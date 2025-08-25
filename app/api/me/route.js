import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { ObjectId } from "mongodb"
import clientPromise from "@/lib/mongodb-utils"
import { verifyToken } from "@/lib/auth-utils"

export async function GET() {
  try {
    // 1. Check token
    const cookieStore = await cookies()
    const token = cookieStore.get("token")?.value

    if (!token) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      )
    }

    // 2. Verify token
    let decoded
    try {
      decoded = verifyToken(token)
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid token" },
        { status: 401 }
      )
    }

    // 3. Connect DB
    const client = await clientPromise
    const db = client.db("blog_app")

    // 4. Fetch posts for the user
    const posts = await db
      .collection("posts")
      .find({ authorId: new ObjectId(decoded.userId) })
      .sort({ createdAt: -1 })
      .toArray()

    // 5. Calculate stats
    const totalViews = posts.reduce((sum, post) => sum + (post.views || 0), 0)
    const totalLikes = posts.reduce(
      (sum, post) => sum + ((post.likes || []).length || 0),
      0
    )
    const totalComments = posts.reduce(
      (sum, post) => sum + ((post.comments || []).length || 0),
      0
    )

    // 6. Format posts (convert _id → id)
    const formattedPosts = posts.map((post) => ({
      id: post._id.toString(),
      title: post.title,
      excerpt: post.excerpt || post.content?.slice(0, 120) || "",
      createdAt: post.createdAt,
      views: post.views || 0,
      likes: post.likes || [],
      comments: post.comments || [],
      status: post.status || "published",
    }))

    return NextResponse.json({
      success: true,
      stats: {
        totalPosts: posts.length,
        totalViews,
        totalLikes,
        totalComments,
      },
      posts: formattedPosts,
    })
  } catch (err) {
    console.error("Dashboard API Error:", err)
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    )
  }
}
