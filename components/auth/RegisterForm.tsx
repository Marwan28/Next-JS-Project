"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { signIn } from "next-auth/react"
import { useFormik } from "formik"
import * as Yup from "yup"
import axios from "axios"
import toast from "react-hot-toast"

const registerSchema = Yup.object({
  name: Yup.string().min(3, "Name is too short").required("Name is required"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  password: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords must match")
    .required("Confirm password is required"),
})

export function RegisterForm() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const callbackUrl = searchParams.get("callbackUrl") || "/"

  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    validationSchema: registerSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        await axios.post("/api/register", {
          name: values.name,
          email: values.email,
          password: values.password,
        })

        const result = await signIn("credentials", {
          email: values.email,
          password: values.password,
          redirect: false,
          callbackUrl,
        })

        if (result?.error) {
          toast.success("Account created. Please login")
          router.push("/login")
          return
        }

        toast.success("Account created successfully")
        router.push(result?.url || callbackUrl)
        router.refresh()
      } catch (error) {
        if (axios.isAxiosError(error)) {
          toast.error(error.response?.data?.message || "Registration failed")
        } else {
          toast.error("Registration failed")
        }
      } finally {
        setSubmitting(false)
      }
    },
  })

  return (
    <div className="mx-auto w-full max-w-xl rounded-xl bg-card p-10 shadow-sm">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-primary">Create Account</h1>
        <p className="mt-3 text-muted-foreground">
          Join NovaCart and start shopping
        </p>
      </div>

      <form onSubmit={formik.handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="name" className="mb-2 block font-medium">
            Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            placeholder="Your name"
            value={formik.values.name}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className="h-13 w-full rounded-lg border border-border px-4 outline-none focus:border-primary"
          />
          {formik.touched.name && formik.errors.name ? (
            <p className="mt-1 text-sm text-destructive">
              {formik.errors.name}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="email" className="mb-2 block font-medium">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="you@example.com"
            value={formik.values.email}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className="h-13 w-full rounded-lg border border-border px-4 outline-none focus:border-primary"
          />
          {formik.touched.email && formik.errors.email ? (
            <p className="mt-1 text-sm text-destructive">
              {formik.errors.email}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="password" className="mb-2 block font-medium">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="Create password"
            value={formik.values.password}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className="h-13 w-full rounded-lg border border-border px-4 outline-none focus:border-primary"
          />
          {formik.touched.password && formik.errors.password ? (
            <p className="mt-1 text-sm text-destructive">
              {formik.errors.password}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="confirmPassword" className="mb-2 block font-medium">
            Confirm Password
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            placeholder="Confirm password"
            value={formik.values.confirmPassword}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className="h-13 w-full rounded-lg border border-border px-4 outline-none focus:border-primary"
          />
          {formik.touched.confirmPassword && formik.errors.confirmPassword ? (
            <p className="mt-1 text-sm text-destructive">
              {formik.errors.confirmPassword}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={formik.isSubmitting}
          className="h-13 w-full rounded-lg bg-primary font-medium text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60"
        >
          {formik.isSubmitting ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <div className="my-8 flex items-center gap-3">
        <div className="h-px flex-1 bg-border" />
        <span className="text-sm text-muted-foreground">Or sign up with</span>
        <div className="h-px flex-1 bg-border" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => signIn("google", { callbackUrl })}
          className="h-13 rounded-lg border border-red-200 bg-red-50 font-semibold text-red-600 transition hover:bg-red-100"
        >
          Google
        </button>

        <button
          type="button"
          onClick={() => signIn("facebook", { callbackUrl })}
          className="h-13 rounded-lg border border-blue-200 bg-blue-50 font-semibold text-blue-700 transition hover:bg-blue-100"
        >
          Facebook
        </button>
      </div>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}
          className="font-medium text-primary hover:underline"
        >
          Login
        </Link>
      </p>
    </div>
  )
}
