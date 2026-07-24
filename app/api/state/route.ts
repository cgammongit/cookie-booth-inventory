import { initDb, snapshot } from "../../../db";
type ProductRow={id:number;name:string;sold:number;starting:number};
type EventRow={id:number;product_id:number;product_name:string};
async function database(){
  const runtime=await import("cloudflare:workers") as {env:{DB:D1Database}};
  return runtime.env.DB;
}

export async function GET() {
  try { return Response.json(await snapshot()); }
  catch (error) { return Response.json({error: error instanceof Error ? error.message : "Database error"}, {status:500}); }
}

export async function POST(request: Request) {
  try {
    await initDb();
    const body = await request.json() as {action?:string; id?:number; value?:number; barcode?:string};
    const db = await database();
    if (body.action === "scan") {
      const product = await db.prepare("SELECT * FROM products WHERE barcode = ?").bind(body.barcode).first<ProductRow>();
      if (!product) return Response.json({error:"Barcode not registered"}, {status:404});
      if (product.sold >= product.starting) return Response.json({error:`${product.name} is out of stock`}, {status:409});
      await db.batch([
        db.prepare("UPDATE products SET sold = sold + 1 WHERE id = ?").bind(product.id),
        db.prepare("INSERT INTO events (product_id, product_name, delta, action) VALUES (?, ?, 1, 'sale')").bind(product.id, product.name),
      ]);
    } else if (body.action === "undo") {
      const event = await db.prepare("SELECT * FROM events WHERE action = 'sale' ORDER BY id DESC LIMIT 1").first<EventRow>();
      if (!event) return Response.json({error:"Nothing to undo"}, {status:409});
      await db.batch([
        db.prepare("UPDATE products SET sold = MAX(0, sold - 1) WHERE id = ?").bind(event.product_id),
        db.prepare("UPDATE events SET action = 'undone' WHERE id = ?").bind(event.id),
      ]);
    } else if (body.action === "inventory") {
      await db.prepare("UPDATE products SET starting = MAX(sold, ?) WHERE id = ?").bind(Number(body.value)||0, body.id).run();
    } else if (body.action === "price") {
      await db.prepare("UPDATE products SET price = MAX(0, ?) WHERE id = ?").bind(Number(body.value)||0, body.id).run();
    } else if (body.action === "reset") {
      await db.batch([
        db.prepare("UPDATE products SET sold = 0"),
        db.prepare("DELETE FROM events"),
      ]);
    } else return Response.json({error:"Unsupported action"}, {status:400});
    return Response.json(await snapshot());
  } catch (error) {
    return Response.json({error:error instanceof Error ? error.message : "Request failed"}, {status:500});
  }
}
