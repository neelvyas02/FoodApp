import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getAuthContext, parseNumber } from "../_lib/auth.js";
import { MenuItem } from "../_lib/models.js";

function mapMenuRow(row: any) {
  return {
    id: Number(row.id || String(row._id).replace(/\D/g, '').slice(-8)),
    name: String(row.item_name),
    category: String(row.category || "General"),
    price: parseNumber(row.selling_price, 0),
    cost: parseNumber(row.food_cost, 0),
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const { restaurantId } = await getAuthContext(req);

    if (req.method === "GET") {
      const data = await MenuItem.find({ restaurant_id: restaurantId }).sort({ item_name: 1 }).lean();
      return res.status(200).json((data || []).map(mapMenuRow));
    }

    if (req.method === "POST") {
      const payload = req.body;
      const items = Array.isArray(payload) ? payload : [payload];

      const rows = items
        .map((item: any) => ({
          restaurant_id: restaurantId,
          id: Math.floor(Math.random() * 2000000000),
          item_name: String(item.name || item.item_name || "").trim(),
          category: String(item.category || "General").trim(),
          selling_price: parseNumber(item.price ?? item.selling_price, 0),
          food_cost: parseNumber(item.cost ?? item.food_cost, 0),
        }))
        .filter((item) => item.item_name.length > 0);

      if (rows.length === 0) return res.status(400).json({ error: "No valid menu items provided" });

      const data = await MenuItem.insertMany(rows);
      return res.status(200).json((data || []).map(mapMenuRow));
    }

    if (req.method === "PUT") {
      const { id, ...updates } = req.body || {};
      if (!id) return res.status(400).json({ error: "Missing id" });

      const patch: Record<string, unknown> = {};
      if (updates.name !== undefined || updates.item_name !== undefined) patch.item_name = String(updates.name || updates.item_name || "").trim();
      if (updates.category !== undefined) patch.category = String(updates.category || "General");
      if (updates.price !== undefined || updates.selling_price !== undefined) patch.selling_price = parseNumber(updates.price ?? updates.selling_price, 0);
      if (updates.cost !== undefined || updates.food_cost !== undefined) patch.food_cost = parseNumber(updates.cost ?? updates.food_cost, 0);

      const data = await MenuItem.findOneAndUpdate(
        { restaurant_id: restaurantId, id: Number(id) },
        { $set: patch },
        { new: true }
      ).lean();

      if (!data) {
        // Fallback for items added before ID was introduced
        const dataById = await MenuItem.findOneAndUpdate(
          { restaurant_id: restaurantId, _id: id },
          { $set: patch },
          { new: true }
        ).lean();
        if (!dataById) return res.status(404).json({ error: "Menu item not found" });
        return res.status(200).json(mapMenuRow(dataById));
      }

      return res.status(200).json(mapMenuRow(data));
    }

    if (req.method === "DELETE") {
      const id = req.query.id || req.body?.id;
      if (!id) return res.status(400).json({ error: "Missing id" });

      const data = await MenuItem.findOneAndDelete({ restaurant_id: restaurantId, id: Number(id) });
      if (!data) {
        const dataById = await MenuItem.findOneAndDelete({ restaurant_id: restaurantId, _id: id });
        if (!dataById) return res.status(404).json({ error: "Menu item not found" });
      }
      
      return res.status(200).json({ success: true });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (error) {
    if (error instanceof Error) {
      const status = error.message === "Unauthorized" || error.message === "Invalid token" ? 401 : 500;
      return res.status(status).json({ error: error.message });
    }
    return res.status(500).json({ error: "Unexpected server error" });
  }
}
