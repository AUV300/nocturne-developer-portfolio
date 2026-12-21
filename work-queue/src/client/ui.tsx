import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { Category, WorkItem, WorkStatus } from "../server/repository.js";

type Filter = "all" | WorkStatus;
type ListResponse = { items: WorkItem[] };
type ItemResponse = { item: WorkItem };

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({})) as { error?: string };
    throw new Error(body.error ?? `Request failed (${response.status})`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

const nextStatus: Record<WorkStatus, WorkStatus> = {
  todo: "doing", doing: "done", done: "todo",
};
const statusLabel: Record<WorkStatus, string> = {
  todo: "To do", doing: "In progress", done: "Done",
};

export function App() {
  const [items, setItems] = useState<WorkItem[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [category, setCategory] = useState<Category>("website");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const suffix = filter === "all" ? "" : `?status=${filter}`;
      const result = await request<ListResponse>(`/api/work-items${suffix}`);
      setItems(result.items);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load work items");
    }
  }, [filter]);

  useEffect(() => { void load(); }, [load]);

  async function addItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;
    setBusy(true);
    setError("");
    try {
      await request<ItemResponse>("/api/work-items", {
        method: "POST",
        body: JSON.stringify({ title, details, category }),
      });
      setTitle("");
      setDetails("");
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save work item");
    } finally {
      setBusy(false);
    }
  }

  async function changeStatus(item: WorkItem) {
    setBusy(true);
    setError("");
    try {
      await request<ItemResponse>(`/api/work-items/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus[item.status] }),
      });
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not update work item");
    } finally {
      setBusy(false);
    }
  }

  async function removeItem(item: WorkItem) {
    setBusy(true);
    setError("");
    try {
      await request<void>(`/api/work-items/${item.id}`, { method: "DELETE" });
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not delete work item");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="Fieldnote home"><span>F</span> Fieldnote</a>
        <span className="demo-tag">Portfolio demo · local data</span>
      </header>

      <section className="intro" aria-labelledby="page-title">
        <p className="eyebrow">SMALL BUSINESS OPERATIONS</p>
        <h1 id="page-title">Work queue</h1>
        <p className="subhead">A simple place to track website upkeep, data jobs, and admin follow-ups.</p>
      </section>

      <section className="content-grid">
        <form className="panel create-panel" onSubmit={addItem}>
          <div className="panel-heading"><div><p className="eyebrow">NEW ITEM</p><h2>Add work</h2></div><span className="plus" aria-hidden="true">+</span></div>
          <label htmlFor="title">Task title</label>
          <input id="title" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} required placeholder="e.g. Check the contact page links" />
          <label htmlFor="details">Notes <span className="optional">Optional</span></label>
          <textarea id="details" value={details} onChange={(event) => setDetails(event.target.value)} maxLength={1000} rows={3} placeholder="Add a short note or acceptance detail" />
          <label htmlFor="category">Work type</label>
          <select id="category" value={category} onChange={(event) => setCategory(event.target.value as Category)}>
            <option value="website">Website maintenance</option>
            <option value="data">Data processing</option>
            <option value="admin">Digital administration</option>
          </select>
          <button className="primary" disabled={busy || !title.trim()} type="submit">{busy ? "Saving…" : "Add to queue"}</button>
        </form>

        <section className="panel queue-panel" aria-labelledby="queue-title">
          <div className="panel-heading"><div><p className="eyebrow">ASSIGNMENTS</p><h2 id="queue-title">Current queue</h2></div><span className="count">{items.length} shown</span></div>
          <div className="filters" role="group" aria-label="Filter work items">
            {(["all", "todo", "doing", "done"] as const).map((value) => (
              <button key={value} type="button" className={filter === value ? "filter active" : "filter"} onClick={() => setFilter(value)} aria-pressed={filter === value}>
                {value === "all" ? "All" : statusLabel[value]}
              </button>
            ))}
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          {items.length === 0 ? (
            <div className="empty"><span aria-hidden="true">✳</span><h3>No work here yet</h3><p>Add a small task to start the queue.</p></div>
          ) : (
            <ul className="items">
              {items.map((item) => (
                <li className="work-item" key={item.id}>
                  <div className="item-copy">
                    <div className="item-meta"><span className={`status status-${item.status}`}>{statusLabel[item.status]}</span><span>{item.category === "website" ? "Website" : item.category === "data" ? "Data" : "Admin"}</span></div>
                    <h3>{item.title}</h3>
                    {item.details && <p>{item.details}</p>}
                  </div>
                  <div className="item-actions">
                    <button className="text-action" type="button" disabled={busy} onClick={() => void changeStatus(item)} aria-label={`Mark ${item.title} ${statusLabel[nextStatus[item.status]]}`}>
                      {item.status === "done" ? "Reopen" : item.status === "todo" ? "Start" : "Complete"}
                    </button>
                    <button className="delete-action" type="button" disabled={busy} onClick={() => void removeItem(item)} aria-label={`Delete ${item.title}`}>Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <p className="note">Demo content only. No customer data, reminders, or external services are connected.</p>
        </section>
      </section>
      <footer>Fieldnote is a self-directed portfolio sample · React · TypeScript · Node.js · PostgreSQL</footer>
    </main>
  );
}
