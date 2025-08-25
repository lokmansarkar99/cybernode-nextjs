import { NextResponse } from "next/server"
import { verifyToken } from "@/../../lib/auth-utils"
import clientPromise from "@/../../lib/mongodb-utils"
import { ObjectId } from "mongodb"
import { cookies } from "next/headers"

export async function GET() {
  try {
    const token = await cookies().get("token")?.value
    if (!token) {
      return NextResponse.json({ success: false, error: "Not authenticated" }, { status: 401 })
    }

    let decoded
    try {
      decoded = verifyToken(token)
    } catch {
      return NextResponse.json({ success: false, error: "Invalid token" }, { status: 401 })
    }

    const client = await clientPromise
    const db = client.db("blog_app")
    const user = await db.collection("users").findOne(
      { _id: new ObjectId(decoded.userId) },
      { projection: { password: 0 } }
    )

    if (!user) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, user })
  } catch (error) {
    console.error("Me error:", error)
    return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 })
  }
}
