import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";
import dotenv from "dotenv";

dotenv.config();

await mongoose.connect(process.env.MONGO_URI);

const email = "its.arsh.v6@gmail.com";
const password = "password123";

const user = await User.findOne({
  email: email.toLowerCase()
}).select("+password");

if (!user) {
  console.log("USER NOT FOUND");
  process.exit(1);
}

const isMatch = await bcrypt.compare(password, user.password);

console.log("USER FOUND:", user.email);
console.log("PASSWORD MATCH:", isMatch);

process.exit(0);