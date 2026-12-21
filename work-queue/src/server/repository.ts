export type Category = "website" | "data" | "admin";
export type WorkStatus = "todo" | "doing" | "done";

export interface WorkItem {
  id: string;
  title: string;
  details: string;
  category: Category;
  status: WorkStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateWorkItem {
  title: string;
  details: string;
  category: Category;
}

export interface UpdateWorkItem {
  status: WorkStatus;
}

export interface QueryResult<T> {
  rows: T[];
}

export interface SqlClient {
  query<T extends Record<string, unknown> = Record<string, unknown>>(
    text: string,
    values?: unknown[],
  ): Promise<QueryResult<T>>;
}

export interface WorkItemRepository {
  list(status?: WorkStatus): Promise<WorkItem[]>;
  create(input: CreateWorkItem): Promise<WorkItem>;
  update(id: string, input: UpdateWorkItem): Promise<WorkItem | null>;
  remove(id: string): Promise<boolean>;
}

type DbRow = Record<string, unknown> & {
  id: string | number | bigint;
  title: string;
  details: string;
  category: Category;
  status: WorkStatus;
  created_at: Date | string;
  updated_at: Date | string;
};

function toWorkItem(row: DbRow): WorkItem {
  return {
    id: String(row.id),
    title: row.title,
    details: row.details,
    category: row.category,
    status: row.status,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

export class PgWorkItemRepository implements WorkItemRepository {
  constructor(private readonly db: SqlClient) {}

  async list(status?: WorkStatus): Promise<WorkItem[]> {
    const result = status
      ? await this.db.query<DbRow>(
          `SELECT id, title, details, category, status, created_at, updated_at
           FROM work_items WHERE status = $1 ORDER BY updated_at DESC, id DESC`,
          [status],
        )
      : await this.db.query<DbRow>(
          `SELECT id, title, details, category, status, created_at, updated_at
           FROM work_items ORDER BY updated_at DESC, id DESC`,
        );
    return result.rows.map(toWorkItem);
  }

  async create(input: CreateWorkItem): Promise<WorkItem> {
    const result = await this.db.query<DbRow>(
      `INSERT INTO work_items (title, details, category)
       VALUES ($1, $2, $3)
       RETURNING id, title, details, category, status, created_at, updated_at`,
      [input.title, input.details, input.category],
    );
    const row = result.rows[0];
    if (!row) throw new Error("Database insert did not return a work item");
    return toWorkItem(row);
  }

  async update(id: string, input: UpdateWorkItem): Promise<WorkItem | null> {
    const result = await this.db.query<DbRow>(
      `UPDATE work_items SET status = $2, updated_at = now()
       WHERE id = $1 RETURNING id, title, details, category, status, created_at, updated_at`,
      [id, input.status],
    );
    const row = result.rows[0];
    return row ? toWorkItem(row) : null;
  }

  async remove(id: string): Promise<boolean> {
    const result = await this.db.query<{ id: string | number }>(
      "DELETE FROM work_items WHERE id = $1 RETURNING id",
      [id],
    );
    return result.rows.length === 1;
  }
}
