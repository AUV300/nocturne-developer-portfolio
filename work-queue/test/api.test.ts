import { describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../src/server/app.js";
import type { CreateWorkItem, UpdateWorkItem, WorkItem, WorkItemRepository, WorkStatus } from "../src/server/repository.js";

class MemoryRepository implements WorkItemRepository {
  items: WorkItem[] = [];
  private nextId = 1;
  async list(status?: WorkStatus) { return this.items.filter((item) => !status || item.status === status); }
  async create(input: CreateWorkItem) {
    const now = new Date().toISOString();
    const item: WorkItem = { ...input, id: String(this.nextId++), status: "todo", createdAt: now, updatedAt: now };
    this.items.push(item);
    return item;
  }
  async update(id: string, input: UpdateWorkItem) {
    const item = this.items.find((candidate) => candidate.id === id);
    if (!item) return null;
    const updated = { ...item, status: input.status, updatedAt: new Date().toISOString() };
    this.items = this.items.map((candidate) => candidate.id === id ? updated : candidate);
    return updated;
  }
  async remove(id: string) {
    const length = this.items.length;
    this.items = this.items.filter((item) => item.id !== id);
    return this.items.length !== length;
  }
}

describe("work queue API", () => {
  it("validates input and supports the full task lifecycle", async () => {
    const repository = new MemoryRepository();
    const app = createApp(repository);
    expect((await request(app).get("/api/health")).body).toEqual({ status: "ok" });
    expect((await request(app).post("/api/work-items").send({ title: "  ", category: "website" })).status).toBe(400);

    const created = await request(app).post("/api/work-items").send({ title: "Refresh catalogue", details: "Fix two SKUs", category: "data" });
    expect(created.status).toBe(201);
    expect(created.body.item.title).toBe("Refresh catalogue");
    expect((await request(app).get("/api/work-items?status=todo")).body.items).toHaveLength(1);
    expect((await request(app).get("/api/work-items?status=bogus")).status).toBe(400);

    const updated = await request(app).patch(`/api/work-items/${created.body.item.id}`).send({ status: "done" });
    expect(updated.body.item.status).toBe("done");
    expect((await request(app).patch("/api/work-items/NaN").send({ status: "done" })).status).toBe(400);
    expect((await request(app).delete(`/api/work-items/${created.body.item.id}`)).status).toBe(204);
    expect((await request(app).delete(`/api/work-items/${created.body.item.id}`)).status).toBe(404);
  });

  it("rejects unexpected fields instead of silently persisting them", async () => {
    const app = createApp(new MemoryRepository());
    const response = await request(app).post("/api/work-items").send({ title: "Task", category: "admin", ownerEmail: "private@example.test" });
    expect(response.status).toBe(400);
  });
});
