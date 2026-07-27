import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getAuthContext, parseNumber } from "../_lib/auth.js";
import { MenuItem, Order } from "../_lib/models.js";

function normalizeItemKey(value: unknown): string {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function getNextOrderNumber(restaurantId: string): Promise<number> {
  const latestOrder = await Order.findOne({ restaurant_id: restaurantId })
    .sort({ order_number: -1 })
    .exec();
    
  if (latestOrder && latestOrder.order_number) {
    return latestOrder.order_number + 1;
  }
  return 1;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const { restaurantId } = await getAuthContext(req);

    if (req.method === "GET") {
      const menuRows = await MenuItem.find({ restaurant_id: restaurantId }).lean();
      const orderRows = await Order.find({ restaurant_id: restaurantId }).sort({ timestamp: -1 }).lean();

      const menuByName = new Map(menuRows.map((row: any) => [normalizeItemKey(row.item_name), row]));
      const grouped = new Map<string, any[]>();

      for (let i = 0; i < orderRows.length; i++) {
        const row = orderRows[i];
        const key = row.order_id || `#${row.order_number}` || `ROW-${row._id}`;
        if (!grouped.has(key)) grouped.set(key, []);
        grouped.get(key)?.push(row);
      }

      const orders = Array.from(grouped.entries()).map(([orderId, rows]) => {
        const items = rows.map((row: any) => {
          const menu = menuByName.get(normalizeItemKey(row.item_name));
          return {
            menuItemId: String(menu?._id || ""),
            name: String(row.item_name || ""),
            qty: Math.max(1, parseNumber(row.quantity, 1)),
            price: parseNumber(menu?.selling_price, 0),
            cost: parseNumber(menu?.food_cost, 0),
          };
        });

        const itemTotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
        const totalCost = items.reduce((sum, item) => sum + item.cost * item.qty, 0);
        const storedFoodTotal = rows.reduce((maxValue, row) => Math.max(maxValue, parseNumber(row?.food_total, 0)), 0);
        const deliveryCharge = rows.reduce((maxValue, row) => Math.max(maxValue, parseNumber(row?.delivery_charge, 0)), 0);
        const storedTotal = rows.reduce((maxValue, row) => Math.max(maxValue, parseNumber(row?.total_amount, 0)), 0);

        const foodTotal = storedFoodTotal > 0 ? storedFoodTotal : itemTotal;
        const total = storedTotal > 0 ? storedTotal : foodTotal + deliveryCharge;
        const margin = total > 0 ? ((total - totalCost) / total) * 100 : 0;

        return {
          id: orderId,
          orderNumber: parseNumber(rows[0]?.order_number, 0) || null,
          items,
          total,
          totalCost,
          margin,
          timestamp: rows[0]?.timestamp || new Date().toISOString(),
          channel: String(rows[0]?.channel || "OFFLINE").toUpperCase(),
          deliveryAddress: rows[0]?.delivery_address || "",
          city: rows[0]?.city || "",
          pincode: rows[0]?.pincode || "",
          foodTotal,
          deliveryCharge,
          posOrderRef: rows[0]?.pos_order_ref || "",
        };
      });

      return res.status(200).json(orders);
    }

    if (req.method === "POST") {
      const {
        items,
        channel,
        orderId: incomingOrderId,
        orderNumber: incomingOrderNumber,
        deliveryAddress,
        city,
        pincode,
        deliveryCharge,
        totalAmount,
      } = req.body || {};

      if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: "Expected non-empty items array" });
      }

      const allowedChannels = new Set(["OFFLINE", "ZOMATO", "SWIGGY", "CALL", "OTHER"]);
      const normalizedChannel = String(channel || "OFFLINE").toUpperCase();

      const orderNumber = incomingOrderNumber || await getNextOrderNumber(restaurantId);
      const orderId = incomingOrderId || `#${orderNumber}`;
      const timestamp = new Date().toISOString();

      const foodTotal = items.reduce((sum: number, item: any) => {
        const qty = Math.max(1, parseNumber(item.qty ?? item.quantity, 1));
        const price = parseNumber(item.price, 0);
        return sum + qty * price;
      }, 0);
      const appliedDelivery = parseNumber(deliveryCharge, 0);
      const appliedTotal = parseNumber(totalAmount, foodTotal + appliedDelivery);

      const rows = items.map((item: any) => ({
        restaurant_id: restaurantId,
        order_id: orderId,
        order_number: orderNumber,
        item_name: String(item.name || "").trim().slice(0, 120),
        quantity: Math.max(1, parseNumber(item.qty ?? item.quantity, 1)),
        channel: allowedChannels.has(normalizedChannel) ? normalizedChannel : "OFFLINE",
        timestamp,
        delivery_address: deliveryAddress ? String(deliveryAddress) : null,
        city: city ? String(city) : null,
        pincode: pincode ? String(pincode) : null,
        food_total: foodTotal,
        delivery_charge: appliedDelivery,
        total_amount: appliedTotal,
      })).filter((row: any) => row.item_name.length > 0);

      if (rows.length === 0) return res.status(400).json({ error: "No valid order items provided" });

      await Order.insertMany(rows);

      return res.status(200).json({ orderId, orderNumber, insertedItems: rows.length, timestamp, totalAmount: appliedTotal });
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
