import type { AppUser } from "@/types/user"
import { api } from "./config"

export async function getUsers(): Promise<AppUser[]> {
  const response = await api.get<AppUser[]>("/users")
  return response.data
}

export async function getUserById(id: string): Promise<AppUser | null> {
  const response = await api.get<AppUser[]>("/users", {
    params: { id },
  })

  return response.data[0] ?? null
}

export async function getUserByEmail(email: string): Promise<AppUser | null> {
  const response = await api.get<AppUser[]>("/users", {
    params: { email },
  })

  return response.data[0] ?? null
}

export async function createUser(user: AppUser): Promise<AppUser> {
  const response = await api.post<AppUser>("/users", user)
  return response.data
}

export async function updateUser(
  id: string,
  user: Partial<AppUser>
): Promise<AppUser> {
  const response = await api.patch<AppUser>(`/users/${id}`, user)
  return response.data
}

export async function ensureUser(user: {
  name?: string | null
  email: string
  image?: string | null
}): Promise<AppUser> {
  const existingUser = await getUserByEmail(user.email)

  if (existingUser) {
    return existingUser
  }

  return createUser({
    id: crypto.randomUUID(),
    name: user.name ?? "NovaCart User",
    email: user.email,
    avatar: user.image ?? undefined,
    phone: "",
    address: "",
  })
}
