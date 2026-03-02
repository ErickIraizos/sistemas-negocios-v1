import { pool } from "./db";
import type { TableInfo, QueryResult, DbStatus } from "@shared/schema";

export interface IStorage {
  getDbStatus(): Promise<DbStatus>;
  getDbStructure(): Promise<TableInfo[]>;
  executeQuery(query: string): Promise<QueryResult>;
}

export class DatabaseStorage implements IStorage {
  async getDbStatus(): Promise<DbStatus> {
    try {
      await pool.query('SELECT 1');
      return { connected: true };
    } catch (error: any) {
      return { connected: false, error: error.message };
    }
  }

  async getDbStructure(): Promise<TableInfo[]> {
    const tablesQuery = `
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' AND table_type = 'BASE TABLE';
    `;
    
    const tablesRes = await pool.query(tablesQuery);
    const tables = tablesRes.rows;
    
    const structure: TableInfo[] = [];
    
    for (const table of tables) {
      const tableName = table.table_name;
      
      const columnsQuery = `
        SELECT column_name, data_type 
        FROM information_schema.columns 
        WHERE table_name = $1 AND table_schema = 'public';
      `;
      const columnsRes = await pool.query(columnsQuery, [tableName]);
      
      const sampleQuery = `SELECT * FROM "${tableName}" LIMIT 5;`;
      let sampleData = [];
      try {
        const sampleRes = await pool.query(sampleQuery);
        sampleData = sampleRes.rows;
      } catch (e) {
        // Ignore errors for sample data (e.g. permission issues)
      }
      
      structure.push({
        tableName,
        columns: columnsRes.rows.map((c: any) => ({ columnName: c.column_name, dataType: c.data_type })),
        sampleData,
      });
    }
    
    return structure;
  }

  async executeQuery(query: string): Promise<QueryResult> {
    try {
      const res = await pool.query(query);
      // Determine if it was a SELECT query that returns fields
      if (res.fields) {
        return {
          columns: res.fields.map((f: any) => f.name),
          rows: res.rows || [],
        };
      }
      
      // For updates/inserts
      return {
        columns: ['affected_rows'],
        rows: [{ affected_rows: res.rowCount }],
      };
    } catch (error: any) {
      return { columns: [], rows: [], error: error.message };
    }
  }
}

export const storage = new DatabaseStorage();
