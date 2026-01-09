import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";

import Menu from "./models/Menu.js";

import fetch from "node-fetch";
import multer from "multer";

// Multer setup (store image in memory)
const storage = multer.memoryStorage();
const upload = multer({ storage });


dotenv.config();



const app = express();
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error(err));


// Test route
app.get("/", (req, res) => {
  res.send("Backend running 🚀");
});

// GENERATE MENU USING AI
app.post("/generate-menu", async (req, res) => {
  const { text } = req.body;
  if (!text) {
    return res.status(400).json({ message: "Text required" });
  }

  try {
    const response = await fetch(
      "https://api-inference.huggingface.co/models/google/flan-t5-small",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.HF_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inputs: `Create a menu item with title, description and price for: ${text}`,
        }),
      }
    );

    const data = await response.json();
    const aiText = data[0]?.generated_text || text;

    res.json({
      title: text,
      description: aiText,
      price: Math.floor(Math.random() * 300) + 100,
    });
  } catch (err) {
    console.error(err);
    res.json({
      title: text,
      description: `Delicious ${text}`,
      price: Math.floor(Math.random() * 300) + 100,
    });
  }
});



// SAVE MENU
// SAVE MENU WITH OPTIONAL IMAGE
app.post("/menu", upload.single("image"), async (req, res) => {
  try {
    const { title, description, price } = req.body;
    let imageUrl = null;

    if (req.file) {
      // Convert uploaded image to base64
      imageUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;
    }

    const menu = new Menu({
      title,
      description,
      price,
      imageUrl
    });

    await menu.save();
    res.json(menu);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to save menu" });
  }
});


// GET ALL MENUS
app.get("/menu", async (req, res) => {
  try {
    const menus = await Menu.find().sort({ createdAt: -1 });
    res.json(menus);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch menus" });
  }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
