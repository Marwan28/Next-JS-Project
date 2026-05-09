"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { useFormik } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";

const loginSchema = Yup.object({
  email: Yup.string().email("Invalid email").required("Email is required"),
  password: Yup.string().required("Password is required"),
});

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const authError = searchParams.get("error");

  useEffect(() => {
    if (authError) {
      toast.error("Social login is not configured correctly yet");
    }
  }, [authError]);

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    validationSchema: loginSchema,
    onSubmit: async (values, { setSubmitting }) => {
      const result = await signIn("credentials", {
        email: values.email,
        password: values.password,
        redirect: false,
        callbackUrl,
      });

      setSubmitting(false);

      if (result?.error) {
        toast.error("Email or password is incorrect");
        return;
      }

      toast.success("Logged in successfully");
      router.push(result?.url || callbackUrl);
      router.refresh();
    },
  });

  return (
    <div className="mx-auto w-full max-w-xl rounded-xl bg-card p-10 shadow-sm">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-primary">Welcome Back</h1>
        <p className="mt-3 text-muted-foreground">
          Login to your NovaCart account
        </p>
      </div>

      <form onSubmit={formik.handleSubmit} className="space-y-5">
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
            placeholder="Enter your password"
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

        <button
          type="submit"
          disabled={formik.isSubmitting}
          className="h-13 w-full rounded-lg bg-primary font-medium text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60"
        >
          {formik.isSubmitting ? "Logging in..." : "Login"}
        </button>
      </form>

      <div className="my-8 flex items-center gap-3">
        <div className="h-px flex-1 bg-border" />
        <span className="text-sm text-muted-foreground">Or continue with</span>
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
        Don&apos;t have an account?{" "}
        <Link
          href={`/register?callbackUrl=${encodeURIComponent(callbackUrl)}`}
          className="font-medium text-primary hover:underline"
        >
          Sign up
        </Link>
      </p>
    </div>
  );
}
