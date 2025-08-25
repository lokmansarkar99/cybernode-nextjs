import { NextResponse } from "next/server"
import clientPromise from "@/../../lib/mongodb-utils"
import { verifyToken } from "@/../../lib/auth-utils"
import { ObjectId } from "mongodb"

// Create Post
export async function POST(req) {
  try {
    const token = req.cookies.get("token")?.value
    if (!token) return NextResponse.json({ success: false, error: "Not authenticated" }, { status: 401 })

    const decoded = verifyToken(token)
    if (!decoded) return NextResponse.json({ success: false, error: "Invalid token" }, { status: 401 })

    const body = await req.json()
    const { title, content, tags } = body

    const client = await clientPromise
    const db = client.db("blog_app")

    const newPost = {
      title,
      content,
      tags: tags || [],
      author: new ObjectId(decoded.userId),
      published: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection("posts").insertOne(newPost)
    return NextResponse.json({ success: true, post: { ...newPost, _id: result.insertedId } })
  } catch (error) {
    console.error("Create Post error:", error)
    return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 })
  }
}

// Get All Posts
export async function GET() {
  try {
    const client = await clientPromise
    const db = client.db("blog_app")
    const posts = await db.collection("posts").find().sort({ createdAt: -1 }).toArray()

    return NextResponse.json({ success: true, posts })
  } catch (error) {
    console.error("Get Posts error:", error)
    return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 })
  }
}
