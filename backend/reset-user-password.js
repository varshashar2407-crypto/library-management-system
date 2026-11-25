import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";
import dotenv from "dotenv";

dotenv.config();

await mongoose.connect(process.env.MONGO_URI);

const email = "its.arsh.v6@gmail.com";
const newPassword = "password123";

const hashed = await bcrypt.hash(newPassword, 10);

const user = await User.findOneAndUpdate(
  { email: email.toLowerCase() },
  { $set: { password: hashed } },
  { new: true }
);

if (!user) {
  console.log("User not found");
  process.exit(1);
}

console.log("Password reset successfully");
console.log("Email:", user.email);
process.exit(0);