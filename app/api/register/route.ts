import { NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { createUser, getUserByEmail } from "@/lib/api/users"
import type { AppUser } from "@/types/user"

export async function POST(request: Request) {
  const body = await request.json()
  const { name, email, password } = body

  if (!name || !email || !password) {
    return NextResponse.json({ message: "Missing fields" }, { status: 400 })
  }

  const existingUser = await getUserByEmail(email)

  if (existingUser) {
    return NextResponse.json(
      { message: "Email already exists" },
      { status: 409 }
    )
  }

  const passwordHash = await bcrypt.hash(password, 10)

  const user: AppUser = {
    id: crypto.randomUUID(),
    name,
    email,
    passwordHash,
    phone: "",
    address: "",
  }

  const createdUser = await createUser(user)

  return NextResponse.json({
    id: createdUser.id,
    name: createdUser.name,
    email: createdUser.email,
  })
}
