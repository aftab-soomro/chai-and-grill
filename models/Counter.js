import mongoose from "mongoose";

// Atomic counters for human-readable numbers (CG-1001, CG-1002, ...).
// `findOneAndUpdate` with `$inc` is atomic, so two orders placed at the same
// moment can never receive the same number.
const counterSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true }, // counter name, e.g. "order"
    seq: { type: Number, default: 0 },
  },
  { collection: "counters", versionKey: false }
);

export default mongoose.models.Counter || mongoose.model("Counter", counterSchema);
