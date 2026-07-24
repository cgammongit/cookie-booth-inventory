export type Product = { id: number; name: string; barcode: string; price: number; starting: number; sold: number };
type BoothEvent = { id:number; product_id:number; product_name:string; delta:number; action:string; created_at:string };
type RuntimeEnv = { DB: D1Database };
async function database() {
  const runtime = await import("cloudflare:workers") as { env: RuntimeEnv };
  return runtime.env.DB;
}
const seeds = [
  ["Thin Mints","810001",6],["Samoas","810002",6],["Tagalongs","810003",6],
  ["Trefoils","810004",6],["Do-Si-Dos","810005",6],["Adventurefuls","810006",6],
  ["Lemon-Ups","810007",6],["Toffee-tastic","810008",6],["ExploreMores","810009",6],
];

export async function initDb() {
  const db = await database();
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL UNIQUE, barcode TEXT NOT NULL UNIQUE,
      price REAL NOT NULL DEFAULT 6, starting INTEGER NOT NULL DEFAULT 24, sold INTEGER NOT NULL DEFAULT 0)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT, product_id INTEGER NOT NULL, product_name TEXT NOT NULL,
      delta INTEGER NOT NULL, action TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)`),
  ]);
  const count = await db.prepare("SELECT COUNT(*) AS total FROM products").first<{total:number}>();
  if (!count?.total) {
    await db.batch(seeds.map(([name, barcode, price]) =>
      db.prepare("INSERT INTO products (name, barcode, price) VALUES (?, ?, ?)").bind(name, barcode, price)));
  }
}

export async function snapshot() {
  await initDb();
  const db = await database();
  const products = await db.prepare("SELECT * FROM products ORDER BY name").all<Product>();
  const events = await db.prepare("SELECT * FROM events ORDER BY id DESC LIMIT 100").all<BoothEvent>();
  return { products: products.results, events: events.results };
}
