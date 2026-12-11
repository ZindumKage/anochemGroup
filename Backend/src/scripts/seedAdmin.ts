import "../config/env";
import mongoose from "mongoose";
import { connectToDatabase } from "../config/db";
import Admin from "../modules/auth/admin.model";

async function seedAdmin() {
  try {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be configured.");
    }

    if (password.length < 8) {
      throw new Error("Admin password must be at least 8 characters.");
    }

    await connectToDatabase();

    const existingAdmin = await Admin.findOne({ email });

    if (existingAdmin) {
      console.log(`Admin already exists: ${email}`);
      console.log("Existing account was left unchanged.");
      return;
    }

    // The Admin model hashes the password through its pre-save hook.
    const admin = new Admin({
      email,
      password,
    });

    await admin.save();

    console.log("Admin account created successfully.");
    console.log(`Email: ${admin.email}`);
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

seedAdmin().catch((error) => {
  console.error("Admin seeding failed:", error);
  process.exitCode = 1;
});
