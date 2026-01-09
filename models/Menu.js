import mongoose from "mongoose";

const menuSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  imageUrl: { type: String },
}, { timestamps: true });

const Menu = mongoose.model("Menu", menuSchema);
export default Menu;  // ✅ This makes it a default export
