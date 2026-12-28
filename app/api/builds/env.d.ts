// The Workers runtime module and the database binding, as far as app/api/builds/ uses them (the site has no workers types).
declare module 'cloudflare:workers' {
  export const env: Record<string, unknown>;
}
declare module '*.sql?raw' {
  const sql: string;
  export default sql;
}
interface D1Result<T = Record<string, unknown>> { results: T[]; meta: { changes: number; last_row_id: number } }
interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  run(): Promise<D1Result>;
}
interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch<T = Record<string, unknown>>(statements: D1PreparedStatement[]): Promise<D1Result<T>[]>;
}
