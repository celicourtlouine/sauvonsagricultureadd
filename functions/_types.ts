export interface D1Row {
  [column: string]: unknown;
}

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  all(): Promise<{ results: D1Row[] }>;
  run(): Promise<unknown>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch(statements: D1PreparedStatement[]): Promise<unknown[]>;
}

export interface PagesContext<Bindings> {
  request: Request;
  env: Bindings;
}

export type PagesFunction<Bindings> = (
  context: PagesContext<Bindings>,
) => Response | Promise<Response>;
