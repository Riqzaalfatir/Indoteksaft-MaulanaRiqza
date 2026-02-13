import { z } from "zod";
import { badRequest, notFound, conflict } from "../errors.js";
import { withTransaction } from "../db.js";
import express from "express";

const bodySchema = z.object({
  customer_name: z.string().min(2),
  items: z.array(z.object({
    product_id: z.coerce.number().int().positive(),
    qty: z.coerce.number().int().positive()
  })).min(1)
});

export function ordersRouter({ db }) {
  const router = express.Router();

 router.post("/", async (req, res, next) => {
  try {
    const parsed = bodySchema.safeParse(req.body);
    if (!parsed.success) {
      throw badRequest("INVALID_BODY", "Body tidak valid", parsed.error.flatten());
    }

    const { customer_name, items } = parsed.data;

    const result = await withTransaction(db, async (trx) => {
      let total = 0;
      const orderItems = [];

      for (const item of items) {
        const product = await trx.get(
          `SELECT id, name, price, stock FROM products WHERE id = ?`,
          item.product_id
        );

        if (!product) {
          throw notFound("PRODUCT_NOT_FOUND", `Product ${item.product_id} tidak ditemukan`);
        }

        const update = await trx.run(
          `UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?`,
          item.qty,
          item.product_id,
          item.qty
        );

        if (update.changes === 0) {
          throw conflict("OUT_OF_STOCK", `Stock tidak cukup untuk product ${item.product_id}`);
        }

        const subtotal = product.price * item.qty;
        total += subtotal;

        orderItems.push({
          product_id: product.id,
          qty: item.qty,
          price_snapshot: product.price
        });
      }

      const orderResult = await trx.run(
        "INSERT INTO orders (customer_name, total) VALUES (?, ?)",
        customer_name,
        total
      );

      const orderId = orderResult.lastID;

      for (const item of orderItems) {
        await trx.run(
          `INSERT INTO order_items (order_id, product_id, qty, price_snapshot)
           VALUES (?, ?, ?, ?)`,
          orderId,
          item.product_id,
          item.qty,
          item.price_snapshot
        );
      }

      return { id: orderId, total };
    });

    return res.status(201).json(result);

  } catch (err) {
    next(err);
  }
});

  router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw badRequest("INVALID_ID", "id tidak valid");
  }

  const order = await db.get(
    "SELECT id, customer_name, total FROM orders WHERE id = ?",
    id
  );

  if (!order) {
    throw notFound("ORDER_NOT_FOUND", `Order ${id} tidak ditemukan`);
  }

  const items = await db.all(
    `SELECT product_id, qty, price_snapshot
     FROM order_items
     WHERE order_id = ?`,
    id
  );

  return res.json({
    ...order,
    items
  });
});

  return router;
}
