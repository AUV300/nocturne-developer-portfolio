import express, { type ErrorRequestHandler } from "express";
import { z } from "zod";
import type { WorkItemRepository, WorkStatus } from "./repository.js";

const categorySchema = z.enum(["website", "data", "admin"]);
const statusSchema = z.enum(["todo", "doing", "done"]);
const createSchema = z.object({
  title: z.string().trim().min(1).max(120),
  details: z.string().max(1000).default(""),
  category: categorySchema,
}).strict();
const updateSchema = z.object({ status: statusSchema }).strict();

export function createApp(repository: WorkItemRepository) {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "32kb" }));

  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

  app.get("/api/work-items", async (req, res, next) => {
    try {
      const rawStatus = req.query.status;
      if (rawStatus !== undefined && typeof rawStatus !== "string") {
        return res.status(400).json({ error: "Invalid status filter" });
      }
      const parsed = rawStatus === undefined ? undefined : statusSchema.safeParse(rawStatus);
      if (parsed && !parsed.success) return res.status(400).json({ error: "Invalid status filter" });
      const status: WorkStatus | undefined = parsed?.success ? parsed.data : undefined;
      return res.json({ items: await repository.list(status) });
    } catch (error) {
      return next(error);
    }
  });

  app.post("/api/work-items", async (req, res, next) => {
    try {
      const parsed = createSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: "Invalid work item", issues: parsed.error.issues });
      return res.status(201).json({ item: await repository.create(parsed.data) });
    } catch (error) {
      return next(error);
    }
  });

  app.patch("/api/work-items/:id", async (req, res, next) => {
    try {
      if (!/^[1-9]\d{0,17}$/.test(req.params.id ?? "")) return res.status(400).json({ error: "Invalid id" });
      const parsed = updateSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: "Invalid update", issues: parsed.error.issues });
      const item = await repository.update(req.params.id!, parsed.data);
      return item ? res.json({ item }) : res.status(404).json({ error: "Work item not found" });
    } catch (error) {
      return next(error);
    }
  });

  app.delete("/api/work-items/:id", async (req, res, next) => {
    try {
      if (!/^[1-9]\d{0,17}$/.test(req.params.id ?? "")) return res.status(400).json({ error: "Invalid id" });
      const removed = await repository.remove(req.params.id!);
      return removed ? res.status(204).end() : res.status(404).json({ error: "Work item not found" });
    } catch (error) {
      return next(error);
    }
  });

  const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
    if (error instanceof SyntaxError && "body" in error) {
      res.status(400).json({ error: "Malformed JSON" });
      return;
    }
    res.status(500).json({ error: "Unexpected server error" });
  };
  app.use(errorHandler);
  return app;
}
