// Run with: npm run seed   (or: npm run seed:destroy to wipe data)
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";

dotenv.config();

const users = [
  { name: "Admin User", email: "admin@example.com", password: "admin123", role: "admin" },
  { name: "Jane Shopper", email: "jane@example.com", password: "password123", role: "user" },
];

const products = [
  {
    name: "Wireless Headphones",
    description: "Over-ear wireless headphones with noise cancellation and 30-hour battery life.",
    price: 89.99,
    category: "Electronics",
    imageUrl: "https://picsum.photos/seed/headphones/400/300",
    countInStock: 25,
  },
  {
    name: "Mechanical Keyboard",
    description: "Compact 75% mechanical keyboard with hot-swappable switches.",
    price: 119.5,
    category: "Electronics",
    imageUrl: "https://picsum.photos/seed/keyboard/400/300",
    countInStock: 15,
  },
  {
    name: "Ceramic Coffee Mug",
    description: "350ml handmade ceramic mug, dishwasher and microwave safe.",
    price: 14.99,
    category: "Home",
    imageUrl: "https://picsum.photos/seed/mug/400/300",
    countInStock: 60,
  },
  {
    name: "Running Shoes",
    description: "Lightweight breathable running shoes with cushioned sole.",
    price: 74.0,
    category: "Apparel",
    imageUrl: "https://picsum.photos/seed/shoes/400/300",
    countInStock: 40,
  },
  {
    name: "Yoga Mat",
    description: "Non-slip 6mm yoga mat with carrying strap.",
    price: 24.99,
    category: "Fitness",
    imageUrl: "https://picsum.photos/seed/yogamat/400/300",
    countInStock: 35,
  },
  {
    name: "Stainless Steel Water Bottle",
    description: "Insulated 750ml bottle, keeps drinks cold for 24 hours.",
    price: 19.99,
    category: "Fitness",
    imageUrl: "https://picsum.photos/seed/bottle/400/300",
    countInStock: 50,
  },
];

const importData = async () => {
  try {
    await connectDB();
    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();

    const createdUsers = await User.create(users);
    const adminUser = createdUsers.find((u) => u.role === "admin");

    const productsWithCreator = products.map((p) => ({ ...p, createdBy: adminUser._id }));
    await Product.insertMany(productsWithCreator);

    console.log("Data imported successfully!");
    console.log("Admin login -> email: admin@example.com | password: admin123");
    console.log("User login  -> email: jane@example.com  | password: password123");
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await connectDB();
    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();
    console.log("Data destroyed!");
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

if (process.argv[2] === "-d") {
  destroyData();
} else {
  importData();
}
