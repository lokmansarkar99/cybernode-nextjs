// Authentication utilities for MongoDB
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import clientPromise from "./mongodb-utils"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

export async function hashPassword(password) {
  return await bcrypt.hash(password, 12)
}

export async function verifyPassword(password, hashedPassword) {
  return await bcrypt.compare(password, hashedPassword)
}

export function generateToken(userId) {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "7d" })
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET)
  } catch (error) {
    return null
  }
}

export async function getUserFromDb(email) {
  const client = await clientPromise
  const db = client.db("blog_app")
  return await db.collection("users").findOne({ email })
}

export async function createUser(userData) {
  const client = await clientPromise
  const db = client.db("blog_app")

  const adminEmails = ["admin@blog.com", "superadmin@blog.com"]
  const isAdmin = adminEmails.includes(userData.email) || userData.email.endsWith("@admin.blog.com")

  const newUser = {
    ...userData,
    password: await hashPassword(userData.password),
    role: isAdmin ? "admin" : "user",
    createdAt: new Date(),
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${userData.email}`,
  }

  const result = await db.collection("users").insertOne(newUser)
  return { ...newUser, _id: result.insertedId }
}

export async function updateUserInDb(userId, updateData) {
  const client = await clientPromise
  const db = client.db("blog_app")

  await db.collection("users").updateOne({ _id: userId }, { $set: updateData })
}
