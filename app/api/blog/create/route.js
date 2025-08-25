import { NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb-utils"

export async function POST(req) {
  try {
    const data = await req.json()
    const client = await clientPromise
    const db = client.db("blog_app")

    const newPost = {
      ...data,
      createdAt: new Date(),
      updatedAt: new Date(),
      views: 0,
      likes: [],
      comments: [],
    }

    const result = await db.collection("posts").insertOne(newPost)
    return NextResponse.json({ ...newPost, _id: result.insertedId })
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
