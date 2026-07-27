import type { VercelRequest } from "@vercel/node";
import jwt from "jsonwebtoken";
import { connectDB } from "./db.js";
import { Restaurant, User } from "./models.js";

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret-for-dev";

export interface AuthContext {
  userId: string;
  restaurantId: string;
}

export async function getAuthContext(req: VercelRequest): Promise<AuthContext> {
  await connectDB();

  const token = req.headers.authorization?.split(" ")[1];
  if (!token) {
    throw new Error("Unauthorized");
  }

  let decoded: any;
  try {
    decoded = jwt.verify(token, JWT_SECRET);
  } catch (error) {
    throw new Error("Invalid token");
  }

  const userId = decoded.userId;
  if (!userId) {
    throw new Error("Invalid token payload");
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new Error("User not found");
  }

  let restaurant = await Restaurant.findOne({ user_id: userId });
  if (!restaurant) {
    // Auto-create restaurant for new user
    restaurant = await Restaurant.create({
      user_id: userId,
      name: "",
      location: "",
      cuisine: "",
      city: "",
      area: "",
      total_orders: 0,
      uses_pos: false,
      setup_complete: false,
    });
  }

  return { userId: String(user._id), restaurantId: String(restaurant._id) };
}

export function parseNumber(value: unknown, fallback = 0): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}
