import clientPromise from "@/../../lib/mongodb-utils"
import { NextResponse } from "next/server"

// GET all posts (with optional query filters)
export async function GET(req) {
  try {
    const client = await clientPromise
    const db = client.db("blog_app") // change DB name as needed
    const collection = db.collection("posts")

    const { searchParams } = new URL(req.url)
    const filters = {}
    if (searchParams.get("author")) {
      filters.author = searchParams.get("author")
    }
    if (searchParams.get("title")) {
      filters.title = { $regex: searchParams.get("title"), $options: "i" }
    }

    const posts = await collection.find(filters).toArray()

    return NextResponse.json(posts)
  } catch (error) {
    console.error("GET error:", error)
    return NextResponse.json({ error: "Failed to fetch posts" }, { status: 500 })
  }
}

// CREATE new post
export async function POST(req) {
  try {
    const body = await req.json()
    const client = await clientPromise
    const db = client.db("myblog")
    const collection = db.collection("posts")

    const newPost = {
      title: body.title || "Untitled",
      content: body.content || "",
      author: body.author || "Anonymous",
      createdAt: new Date(),
    }

    const result = await collection.insertOne(newPost)

    return NextResponse.json({ ...newPost, _id: result.insertedId })
  } catch (error) {
    console.error("POST error:", error)
    return NextResponse.json({ error: "Failed to create post" }, { status: 500 })
  }
}
