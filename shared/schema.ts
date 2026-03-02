import { z } from "zod";

export const queryRequestSchema = z.object({
  query: z.string().min(1, "Query is required"),
});

export type QueryRequest = z.infer<typeof queryRequestSchema>;

export interface TableInfo {
  tableName: string;
  columns: { columnName: string; dataType: string }[];
  sampleData: any[];
}

export interface QueryResult {
  columns: string[];
  rows: any[];
  error?: string;
}

export interface DbStatus {
  connected: boolean;
  error?: string;
}
