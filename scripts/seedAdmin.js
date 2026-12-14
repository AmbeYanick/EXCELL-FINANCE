import dotenv from "dotenv";
import readline from "readline";
import connectDB from "../config/db.js";
import Admin from "../models/Admin.js";
import mongoose from "mongoose";

dotenv.config();

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (question) => new Promise((resolve) => rl.question(question, resolve));

const run = async () => {
  await connectDB();
  const name = await ask("Admin name: ");
  const email = await ask("Admin email: ");
  const password = await ask("Admin password (min 8 chars): ");
  const roleInput = await ask("Role (admin/super_admin) [admin]: ");

  const existing = await Admin.findOne({ email: email.toLowerCase() });
  if (existing) {
    console.log("An admin with that email already exists.");
    rl.close();
    await mongoose.disconnect();
    return;
  }

  const admin = await Admin.create({
    name, email, password,
    role: roleInput.trim() === "super_admin" ? "super_admin" : "admin",
  });

  console.log(`Admin created: ${admin.email} (${admin.role})`);
  rl.close();
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});