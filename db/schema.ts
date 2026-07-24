import { sql } from "drizzle-orm";
import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const products = sqliteTable("products", {
  id: integer("id").primaryKey({autoIncrement:true}),
  name: text("name").notNull().unique(),
  barcode: text("barcode").notNull().unique(),
  price: real("price").notNull().default(6),
  starting: integer("starting").notNull().default(24),
  sold: integer("sold").notNull().default(0),
});

export const events = sqliteTable("events", {
  id: integer("id").primaryKey({autoIncrement:true}),
  productId: integer("product_id").notNull(),
  productName: text("product_name").notNull(),
  delta: integer("delta").notNull(),
  action: text("action").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});
