import type { Metadata } from "next"
import "./globals.css"
import { QueryProvider } from "@/providers/QueryProvider"
import { Navbar } from "@/components/layout/Navbar"

export const metadata: Metadata = {
  title: "NovaCart",
  description: "Modern e-commerce web app built with Next.js",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body>
        <QueryProvider>
          <Navbar />
          {children}
        </QueryProvider>
      </body>
    </html>
  )
}
