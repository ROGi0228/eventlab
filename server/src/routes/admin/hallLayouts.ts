import { Router } from "express";
import { pool } from "../../db/pool.js";
import { requireAdmin } from "../../middleware/adminAuth.js";
import type { HallLayoutDefinition } from "../../hall/layouts.js";

export const adminHallLayoutsRouter = Router();
adminHallLayoutsRouter.use(requireAdmin);

adminHallLayoutsRouter.get("/", async (_req, res) => {
  const { rows } = await pool.query<{
    id: string;
    slug: string;
    name: string;
    definition: HallLayoutDefinition;
  }>(`select id, slug, name, definition from hall_layouts order by name`);

  res.json(
    rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      zones: row.definition.zones.map((z) => z.name),
      floors: row.definition.floors.map((f) => f.name),
    }))
  );
});
