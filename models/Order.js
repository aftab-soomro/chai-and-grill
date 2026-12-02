import mongoose from "mongoose";
import { ORDER_STATUSES, PAYMENT_METHODS, PAYMENT_STATUSES } from "../lib/constants.js";

// Each line is a SNAPSHOT taken at checkout: if the menu price changes later,
// old orders still show what the customer actually paid.
const orderItemSchema = new mongoose.Schema(
  {
    menuItem: { type: mongoose.Schema.Types.ObjectId, ref: "MenuItem" },
    name: { type: String, required: true },
    variantName: { type: String, default: "" }, // size snapshot, e.g. "Large" ("" = no sizes)
    price: { type: Number, required: true, min: 0 }, // price of that size at checkout
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const statusEntrySchema = new mongoose.Schema(
  {
    status: { type: String, enum: ORDER_STATUSES, required: true },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true }, // e.g. CG-1042
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items: {
      type: [orderItemSchema],
      validate: { validator: (items) => items.length > 0, message: "An order needs at least one item" },
    },
    subtotal: { type: Number, required: true, min: 0 },
    deliveryCharge: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    customer: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      altPhone: { type: String, trim: true, default: "" },
      address: { type: String, required: true, trim: true },
      streetAddress: { type: String, required: true, trim: true },
      notes: { type: String, trim: true, default: "" },
    },
    paymentMethod: { type: String, enum: PAYMENT_METHODS, required: true },
    paymentStatus: { type: String, enum: PAYMENT_STATUSES, default: "PENDING" },
    // Filled in by the payment gateway (simulated for now) when an online payment succeeds.
    paymentRef: { type: String, default: "" },
    paidAt: { type: Date, default: null },
    status: { type: String, enum: ORDER_STATUSES, default: "RECEIVED", index: true },
    statusHistory: { type: [statusEntrySchema], default: [] },
  },
  { timestamps: true, collection: "orders" }
);

orderSchema.index({ createdAt: -1 });

export default mongoose.models.Order || mongoose.model("Order", orderSchema);
