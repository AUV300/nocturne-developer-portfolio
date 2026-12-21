import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { PgWorkItemRepository } from "../src/server/repository.js";

const databases: PGlite[] = [];
async function fixture() {
  const db = new PGlite();
  databases.push(db);
  const schema = await readFile(resolve(process.cwd(), "src/server/schema.sql"), "utf8");
  await db.exec(schema);
  return { db, repository: new PgWorkItemRepository(db) };
}

afterEach(async () => {
  await Promise.all(databases.splice(0).map((db) => db.close()));
});

describe("PostgreSQL repository", () => {
  it("creates, filters, updates and deletes a work item using PostgreSQL SQL", async () => {
    const { repository } = await fixture();
    const website = await repository.create({ title: "Check footer links", details: "Check staging links", category: "website" });
    const data = await repository.create({ title: "Normalize catalogue CSV", details: "", category: "data" });

    expect(website.status).toBe("todo");
    expect(website.id).toMatch(/^\d+$/);
    expect((await repository.list()).map((item) => item.title)).toContain("Normalize catalogue CSV");
    expect((await repository.list("todo"))).toHaveLength(2);

    const updated = await repository.update(website.id, { status: "doing" });
    expect(updated?.status).toBe("doing");
    expect(await repository.list("todo")).toHaveLength(1);
    expect(await repository.remove(data.id)).toBe(true);
    expect(await repository.remove(data.id)).toBe(false);
    expect(await repository.list()).toHaveLength(1);
  });

  it("enforces database constraints even if an invalid insert bypasses API validation", async () => {
    const { db } = await fixture();
    await expect(db.query("INSERT INTO work_items (title, details, category) VALUES ($1, $2, $3)", ["   ", "", "website"]))
      .rejects.toThrow();
    await expect(db.query("INSERT INTO work_items (title, details, category) VALUES ($1, $2, $3)", ["OK", "", "payments"]))
      .rejects.toThrow();
  });
});
