import clientPromise from "@/../../lib/mongodb-utils";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

// GET single post
export async function GET(req, { params }) {
  try {
    // Validate the ID before attempting to use it
    if (!params.id || !ObjectId.isValid(params.id)) {
      return NextResponse.json(
        { error: "Invalid post ID provided." },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("blog_app");
    const collection = db.collection("posts");

    const post = await collection.findOne({ _id: new ObjectId(params.id) });
    if (!post) {
      return NextResponse.json({ error: "Post not found." }, { status: 404 });
    }

    return NextResponse.json(post);
  } catch (error) {
    console.error("GET /[id] error:", error);
    return NextResponse.json(
      { error: "Failed to fetch post." },
      { status: 500 }
    );
  }
}

// UPDATE post
export async function PUT(req, { params }) {
  try {
    // Validate the ID before attempting to use it
    if (!params.id || !ObjectId.isValid(params.id)) {
      return NextResponse.json(
        { error: "Invalid post ID provided." },
        { status: 400 }
      );
    }
    
    const body = await req.json();
    const client = await clientPromise;
    const db = client.db("blog_app");
    const collection = db.collection("posts");

    await collection.updateOne(
      { _id: new ObjectId(params.id) },
      { $set: { ...body, updatedAt: new Date() } }
    );

    return NextResponse.json({ message: "Post updated successfully." });
  } catch (error) {
    console.error("PUT error:", error);
    return NextResponse.json(
      { error: "Failed to update post." },
      { status: 500 }
    );
  }
}

// DELETE post
export async function DELETE(req, { params }) {
  try {
    // Validate the ID before attempting to use it
    if (!params.id || !ObjectId.isValid(params.id)) {
      return NextResponse.json(
        { error: "Invalid post ID provided." },
        { status: 400 }
      );
    }
    
    const client = await clientPromise;
    const db = client.db("blog_app");
    const collection = db.collection("posts");

    await collection.deleteOne({ _id: new ObjectId(params.id) });

    return NextResponse.json({ message: "Post deleted successfully." });
  } catch (error) {
    console.error("DELETE error:", error);
    return NextResponse.json(
      { error: "Failed to delete post." },
      { status: 500 }
    );
  }
}