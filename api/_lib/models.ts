import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  full_name: { type: String },
}, { timestamps: true });

const RestaurantSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  name: { type: String, default: '' },
  location: { type: String, default: '' },
  cuisine: { type: String, default: '' },
  phone: { type: String },
  uses_pos: { type: Boolean, default: false },
  setup_complete: { type: Boolean, default: false },
  pos_type: { type: String },
  pos_api_base_url: { type: String },
  pos_api_key: { type: String },
  pos_restaurant_id: { type: String },
  pos_secret_key: { type: String },
  pos_auto_sync: { type: Boolean, default: false },
  pos_sync_interval_minutes: { type: Number, default: 5 },
  city: { type: String, default: '' },
  area: { type: String, default: '' },
  total_orders: { type: Number, default: 0 },
}, { timestamps: true });

const MenuItemSchema = new mongoose.Schema({
  restaurant_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  id: { type: Number },
  item_name: { type: String, required: true },
  selling_price: { type: Number, default: 0 },
  food_cost: { type: Number, default: 0 },
  category: { type: String, default: 'General' },
  aliases: { type: mongoose.Schema.Types.Mixed }, // JSONB
}, { timestamps: true });

const OrderSchema = new mongoose.Schema({
  restaurant_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  order_id: { type: String, required: true },
  order_number: { type: Number },
  item_name: { type: String, required: true },
  quantity: { type: Number, default: 1 },
  channel: { type: String, default: 'OFFLINE' },
  timestamp: { type: Date, default: Date.now },
  delivery_address: { type: String },
  city: { type: String },
  pincode: { type: String },
  food_total: { type: Number, default: 0 },
  delivery_charge: { type: Number, default: 0 },
  total_amount: { type: Number, default: 0 },
  pos_order_ref: { type: String },
}, { timestamps: { createdAt: 'created_at', updatedAt: false } });

const ChannelSchema = new mongoose.Schema({
  restaurant_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  name: { type: String, required: true },
  commission_percentage: { type: Number, default: 0 },
  enabled: { type: Boolean, default: true },
}, { timestamps: true });

ChannelSchema.index({ restaurant_id: 1, name: 1 }, { unique: true });

const CallLogSchema = new mongoose.Schema({
  call_sid: { type: String, required: true, unique: true },
  restaurant_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant' },
  caller_phone: { type: String },
  to_phone: { type: String },
  language: { type: String },
  status: { type: String },
  transcript: { type: mongoose.Schema.Types.Mixed },
  detected_items: { type: mongoose.Schema.Types.Mixed },
  order_json: { type: mongoose.Schema.Types.Mixed },
  order_id: { type: String },
  total: { type: Number },
  is_transferred: { type: Boolean, default: false },
  started_at: { type: Date },
}, { timestamps: true });

export const User = mongoose.models.User || mongoose.model('User', UserSchema);
export const Restaurant = mongoose.models.Restaurant || mongoose.model('Restaurant', RestaurantSchema);
export const MenuItem = mongoose.models.MenuItem || mongoose.model('MenuItem', MenuItemSchema);
export const Order = mongoose.models.Order || mongoose.model('Order', OrderSchema);
export const Channel = mongoose.models.Channel || mongoose.model('Channel', ChannelSchema);
export const CallLog = mongoose.models.CallLog || mongoose.model('CallLog', CallLogSchema);
