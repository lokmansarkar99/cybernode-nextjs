// app/api/auth/register/route.js
import { createUser, getUserFromDb, verifyPassword } from "@/lib/auth-utils"

export async function POST(req) {
  try {
    const body = await req.json()
    const { name, email, password } = body

    const existingUser = await getUserFromDb(email)
    if (existingUser) {
      return new Response(JSON.stringify({ success: false, error: "User already exists" }), { status: 400 })
    }

    const user = await createUser({ name, email, password })
    return new Response(JSON.stringify({ success: true, user }), { status: 201 })
  } catch (err) {
    return new Response(JSON.stringify({ success: false, error: "Something went wrong" }), { status: 500 })
  }
}
