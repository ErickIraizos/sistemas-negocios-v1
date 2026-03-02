import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get(api.db.status.path, async (req, res) => {
    const status = await storage.getDbStatus();
    res.json(status);
  });

  app.get(api.db.structure.path, async (req, res) => {
    try {
      const structure = await storage.getDbStructure();
      res.json(structure);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post(api.db.query.path, async (req, res) => {
    try {
      const input = api.db.query.input.parse(req.body);
      const result = await storage.executeQuery(input.query);
      if (result.error) {
        return res.status(400).json({ error: result.error });
      }
      res.json({
        columns: result.columns,
        rows: result.rows
      });
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      res.status(500).json({ message: error.message });
    }
  });

  return httpServer;
}
