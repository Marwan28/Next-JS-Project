import { getServerSession } from "next-auth"
import { redirect } from "next/navigation"
import { authOptions } from "@/auth"
import { ProfileClient } from "@/components/profile/ProfileClient"

export default async function ProfilePage() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.email) {
    redirect("/login?callbackUrl=/profile")
  }

  return (
    <ProfileClient
      sessionUser={{
        name: session.user.name,
        email: session.user.email,
        image: session.user.image,
      }}
    />
  )
}
