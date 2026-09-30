import bcrypt from "bcryptjs"
import connectDB from "../lib/db"
import AdminModel from "../models/Admin"

async function createCustomAdmin() {
    try {
        console.log("Connecting to MongoDB...")
        await connectDB()
        console.log("Connected to MongoDB successfully")

        const email = "superadmin@gmail.com"

        // Check if admin already exists
        const existingAdmin = await AdminModel.findOne({ email })

        if (existingAdmin) {
            console.log(`Admin with email ${email} already exists`)
            return
        }

        // Create admin user with custom credentials
        const hashedPassword = await bcrypt.hash("superadmin123", 10)

        await AdminModel.create({
            name: "Custom Admin",
            email,
            passwordHash: hashedPassword,
            role: "admin",
            createdAt: new Date(),
        })

        console.log("Custom admin user created successfully")
        console.log("Email: superadmin@gmail.com")
        console.log("Password: superadmin123")
    } catch (error) {
        console.error("Error creating custom admin:", error)
    } finally {
        process.exit(0)
    }
}

createCustomAdmin()