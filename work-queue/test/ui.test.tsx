import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "../src/client/ui.js";
import type { WorkItem } from "../src/server/repository.js";

const row: WorkItem = {
  id: "1", title: "Review product links", details: "Check the top five pages", category: "website",
  status: "todo", createdAt: "2026-12-21T00:00:00.000Z", updatedAt: "2026-12-21T00:00:00.000Z",
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
}

describe("work queue interface", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json({ items: [row] })));
  });
  afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

  it("shows work, changes status, and uses accessible action labels", async () => {
    const user = userEvent.setup();
    vi.mocked(fetch).mockResolvedValueOnce(json({ items: [row] }))
      .mockResolvedValueOnce(json({ item: { ...row, status: "doing" } }))
      .mockResolvedValueOnce(json({ items: [{ ...row, status: "doing" }] }));
    render(<App />);

    expect(await screen.findByRole("heading", { name: "Review product links" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Mark Review product links In progress" }));
    await waitFor(() => expect(fetch).toHaveBeenCalledWith("/api/work-items/1", expect.objectContaining({ method: "PATCH" })));
    expect((await screen.findAllByText("In progress")).length).toBe(2);
  });

  it("adds a task with the selected category", async () => {
    const user = userEvent.setup();
    vi.mocked(fetch).mockResolvedValueOnce(json({ items: [] }))
      .mockResolvedValueOnce(json({ item: row }, 201))
      .mockResolvedValueOnce(json({ items: [row] }));
    render(<App />);
    await user.type(await screen.findByLabelText("Task title"), "Review product links");
    await user.selectOptions(screen.getByLabelText("Work type"), "website");
    await user.click(screen.getByRole("button", { name: "Add to queue" }));
    await waitFor(() => expect(fetch).toHaveBeenCalledWith("/api/work-items", expect.objectContaining({ method: "POST" })));
    expect(await screen.findByRole("heading", { name: "Review product links" })).toBeInTheDocument();
  });
});
