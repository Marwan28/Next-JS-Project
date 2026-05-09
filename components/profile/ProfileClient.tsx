"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useFormik } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import { Package, Save, User } from "lucide-react";
import { ensureUser, updateUser } from "@/lib/api/users";
import { getOrdersByUserEmail } from "@/lib/api/orders";

type ProfileClientProps = {
  sessionUser: {
    name?: string | null;
    email: string;
    image?: string | null;
  };
};

const profileSchema = Yup.object({
  name: Yup.string().min(3, "Name is too short").required("Name is required"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  phone: Yup.string(),
  address: Yup.string(),
});
const orderStatusStyles = {
  pending: "text-warning",
  processing: "text-primary",
  shipped: "text-secondary",
  delivered: "text-success",
  cancelled: "text-destructive",
};

export function ProfileClient({ sessionUser }: ProfileClientProps) {
  const queryClient = useQueryClient();

  const userQuery = useQuery({
    queryKey: ["user", sessionUser.email],
    queryFn: () =>
      ensureUser({
        name: sessionUser.name,
        email: sessionUser.email,
        image: sessionUser.image,
      }),
  });

  const ordersQuery = useQuery({
    queryKey: ["orders", sessionUser.email],
    queryFn: () => getOrdersByUserEmail(sessionUser.email),
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (values: {
      name: string;
      email: string;
      phone: string;
      address: string;
    }) => {
      if (!userQuery.data) {
        throw new Error("User data is not loaded");
      }

      return updateUser(userQuery.data.id, {
        name: values.name,
        email: values.email,
        phone: values.phone,
        address: values.address,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user", sessionUser.email] });
      toast.success("Profile updated successfully");
    },
    onError: () => {
      toast.error("Failed to update profile");
    },
  });

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      name: userQuery.data?.name ?? sessionUser.name ?? "",
      email: userQuery.data?.email ?? sessionUser.email,
      phone: userQuery.data?.phone ?? "",
      address: userQuery.data?.address ?? "",
    },
    validationSchema: profileSchema,
    onSubmit: async (values) => {
      await updateProfileMutation.mutateAsync(values);
    },
  });

  const orders = ordersQuery.data ?? [];

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold">My Profile</h1>
        <p className="mt-2 text-muted-foreground">
          Manage your account information and view your orders.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[420px_1fr]">
        <section className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <User size={22} />
            </div>
            <div>
              <h2 className="text-xl font-semibold">Account Details</h2>
              <p className="text-sm text-muted-foreground">
                Update your personal data.
              </p>
            </div>
          </div>

          <form onSubmit={formik.handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="name" className="mb-2 block font-medium">
                Name
              </label>
              <input
                id="name"
                name="name"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="h-12 w-full rounded-lg border border-border px-4 outline-none focus:border-primary"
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
                value={formik.values.email}
                disabled
                className="h-12 w-full rounded-lg border border-border bg-muted px-4 text-muted-foreground outline-none"
              />
            </div>

            <div>
              <label htmlFor="phone" className="mb-2 block font-medium">
                Phone
              </label>
              <input
                id="phone"
                name="phone"
                value={formik.values.phone}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Your phone number"
                className="h-12 w-full rounded-lg border border-border px-4 outline-none focus:border-primary"
              />
            </div>

            <div>
              <label htmlFor="address" className="mb-2 block font-medium">
                Address
              </label>
              <textarea
                id="address"
                name="address"
                value={formik.values.address}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Your address"
                rows={4}
                className="w-full resize-none rounded-lg border border-border px-4 py-3 outline-none focus:border-primary"
              />
            </div>

            <button
              type="submit"
              disabled={formik.isSubmitting || updateProfileMutation.isPending}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary font-medium text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60"
            >
              <Save size={18} />
              {updateProfileMutation.isPending ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </section>

        <section className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
              <Package size={22} />
            </div>
            <div>
              <h2 className="text-xl font-semibold">Order History</h2>
              <p className="text-sm text-muted-foreground">
                Track your recent purchases.
              </p>
            </div>
          </div>

          {ordersQuery.isLoading ? (
            <p className="text-muted-foreground">Loading orders...</p>
          ) : orders.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-8 text-center">
              <p className="font-medium">No orders yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Your checkout orders will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-lg border border-border p-4"
                >
                  <div className="mb-3 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold">{order.id}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(order.date).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="font-semibold">${order.total.toFixed(2)}</p>
                      <span
                        className={`text-sm font-semibold capitalize ${orderStatusStyles[order.status]}`}
                      >
                        {order.status}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {order.items.map((item, index) => (
                      <div
                        key={`${order.id}-${item.productId}-${index}`}
                        className="flex justify-between text-sm text-muted-foreground"
                      >
                        <span>
                          {item.productName} x {item.quantity}
                        </span>
                        <span>${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
