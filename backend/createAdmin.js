
import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import Student from "./models/Student.js";

dotenv.config();

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = "admin@campusflow.com";

    const existingAdmin = await Student.findOne({ email });

    if (existingAdmin) {
      console.log("Admin account already exists.");
      return;
    }

    const hashedPassword = await bcrypt.hash("Admin@123", 10);

    await Student.create({
      fullName: "Campus Administrator",
      studentId: "ADMIN001",
      email,
      phone: "9999999999",
      department: "Administration",
      year: "Staff",
      password: hashedPassword,
      role: "admin"
    });

    console.log("Admin account created successfully!");
    console.log("Email:", email);
    console.log("Password: Admin@123");

  } catch (error) {
    console.log("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

createAdmin();
