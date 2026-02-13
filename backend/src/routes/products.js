import express from "express";
import { z } from "zod";
import { badRequest } from "../errors.js";

const querySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  q: z.string().optional()
});

export function productsRouter({ db }) {
  const router = express.Router();

  router.get("/", async (req, res) => {
    const parsed = querySchema.safeParse(req.query);
    if (!parsed.success) {
      throw badRequest("INVALID_QUERY", "Query tidak valid", parsed.error.flatten());
    }
    const { page, limit, q } = parsed.data;
    const offset = (page - 1) * limit;

    // TODO: implement case-insensitive search on name + pagination + total count
    // HINT: for SQLite, you can use `WHERE name LIKE ?` with `%${q}%` and optionally `COLLATE NOCASE`.
    // Response shape:
    // { data: [...], meta: { page, limit, total } }

    let where = "";
    let params = [];

    if (q) {
      where = "WHERE name LIKE ? COLLATE NOCASE";
      params.push(`%${q}%`);
    }

    const data = await db.all(
      `SELECT id, name, price, stock
       FROM products
       ${where}
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    const totalRow = await db.get(
      `SELECT COUNT(*) as total FROM products ${where}`,
      params
    );

    return res.json({
      data,
      meta: {
        page,
        limit,
        total: totalRow.total
      }
    });
  });

  return router;
}
