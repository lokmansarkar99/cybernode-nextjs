// app/api/auth/logout/route.js
import { NextResponse } from "next/server"

export async function POST() {
  try {
    // Clear the "token" cookie
    const res = NextResponse.json({ success: true, message: "Logged out" })
    res.cookies.set("token", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: new Date(0), // expire immediately
    })
    return res
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Logout failed" },
      { status: 500 }
    )
  }
}
