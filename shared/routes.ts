import { z } from 'zod';
import { queryRequestSchema } from './schema';

export const errorSchemas = {
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  db: {
    status: {
      method: 'GET' as const,
      path: '/api/db/status' as const,
      responses: {
        200: z.object({ connected: z.boolean(), error: z.string().optional() }),
      },
    },
    structure: {
      method: 'GET' as const,
      path: '/api/db/structure' as const,
      responses: {
        200: z.array(
          z.object({
            tableName: z.string(),
            columns: z.array(z.object({ columnName: z.string(), dataType: z.string() })),
            sampleData: z.array(z.any()),
          })
        ),
        500: errorSchemas.internal,
      },
    },
    query: {
      method: 'POST' as const,
      path: '/api/db/query' as const,
      input: queryRequestSchema,
      responses: {
        200: z.object({
          columns: z.array(z.string()),
          rows: z.array(z.any()),
          error: z.string().optional()
        }),
        400: z.object({ error: z.string() }),
        500: errorSchemas.internal,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
