"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ShoppingBag, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/Button";
import { QuantitySelector } from "@/components/product/QuantitySelector";
import Image from "next/image";
import {
  getCartItems,
  removeCartItem,
  updateCartItemQuantity,
} from "@/lib/api/cart";
import { createOrder } from "@/lib/api/orders";

type CartClientProps = {
  userId: string;
};

export function CartClient({ userId }: CartClientProps) {
  const queryClient = useQueryClient();
  const [shippingMethod, setShippingMethod] = useState<"standard" | "express">(
    "standard",
  );

  const cartQuery = useQuery({
    queryKey: ["cart", userId],
    queryFn: () => getCartItems(userId),
  });

  const updateQuantityMutation = useMutation({
    mutationFn: ({ id, quantity }: { id: string; quantity: number }) =>
      updateCartItemQuantity(id, quantity),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart", userId] });
    },
  });

  const removeMutation = useMutation({
    mutationFn: removeCartItem,
    onSuccess: () => {
      toast.success("Item removed from cart");
      queryClient.invalidateQueries({ queryKey: ["cart", userId] });
    },
  });

  const cart = cartQuery.data ?? [];

  const cartTotal = cart.reduce((sum, item) => {
    return sum + (item.product?.price ?? 0) * item.quantity;
  }, 0);

  const shippingCost =
    shippingMethod === "express" ? 15 : cartTotal > 50 ? 0 : 5;

  const total = cartTotal + shippingCost;

  const checkoutMutation = useMutation({
    mutationFn: async () => {
      const validItems = cart.filter((item) => item.product);

      const order = await createOrder({
        id: `ORD-${Date.now()}`,
        userId,
        date: new Date().toISOString(),
        status: "pending",
        total,
        items: validItems.map((item) => ({
          productId: item.productId,
          productName: item.product!.name,
          quantity: item.quantity,
          price: item.product!.price,
          image: item.product!.image,
        })),
      });

      await Promise.all(validItems.map((item) => removeCartItem(item.id)));

      return order;
    },
    onSuccess: () => {
      toast.success("Order created successfully");
      queryClient.invalidateQueries({ queryKey: ["cart", userId] });
      queryClient.invalidateQueries({ queryKey: ["orders", userId] });
    },
  });

  if (cartQuery.isLoading) {
    return (
      <div className="min-h-screen bg-background py-12 text-center">
        Loading cart...
      </div>
    );
  }

  if (cartQuery.isError) {
    return (
      <div className="min-h-screen bg-background py-12 text-center text-destructive">
        Failed to load cart
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <ShoppingBag className="mx-auto mb-4 h-24 w-24 text-muted-foreground" />
          <h1 className="mb-2 text-2xl font-bold">Your cart is empty</h1>
          <p className="mb-6 text-muted-foreground">
            Add some products to get started
          </p>
          <Link href="/products">
            <Button>Continue Shopping</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="mb-8 text-3xl font-bold">Shopping Cart</h1>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="divide-y divide-border rounded-lg border border-border bg-white">
              {cart.map((item) => {
                if (!item.product) return null;

                return (
                  <div key={item.id} className="p-6">
                    <div className="flex gap-4">
                      <Link
                        href={`/products/${item.product.id}`}
                        className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-muted"
                      >
                        <Image
                          src={item.product.image}
                          alt={item.product.name}
                          fill
                          sizes="96px"
                          className="object-cover"
                        />
                      </Link>

                      <div className="flex-1">
                        <Link
                          href={`/products/${item.product.id}`}
                          className="font-semibold transition-colors hover:text-primary"
                        >
                          {item.product.name}
                        </Link>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {item.product.stock > 0 ? "In stock" : "Out of stock"}
                        </p>
                        <p className="mt-2 font-semibold">
                          ${item.product.price.toFixed(2)}
                        </p>
                      </div>

                      <div className="flex flex-col items-end justify-between">
                        <button
                          type="button"
                          onClick={() => removeMutation.mutate(item.id)}
                          className="p-2 text-muted-foreground transition-colors hover:text-destructive"
                          aria-label="Remove from cart"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>

                        <QuantitySelector
                          value={item.quantity}
                          onChange={(quantity) =>
                            updateQuantityMutation.mutate({
                              id: item.id,
                              quantity,
                            })
                          }
                          max={item.product.stock}
                          size="sm"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <aside>
            <div className="sticky top-24 rounded-lg border border-border bg-white p-6">
              <h2 className="mb-4 text-xl font-bold">Order Summary</h2>

              <div className="mb-4 space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>${cartTotal.toFixed(2)}</span>
                </div>

                <div className="border-t border-border pt-3">
                  <p className="mb-2 font-medium">Shipping Method</p>
                  <div className="space-y-2">
                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="radio"
                        name="shipping"
                        value="standard"
                        checked={shippingMethod === "standard"}
                        onChange={() => setShippingMethod("standard")}
                        className="h-4 w-4 text-primary focus:ring-primary"
                      />
                      <span className="flex-1 text-sm">
                        Standard (5-7 days)
                      </span>
                      <span className="text-sm">
                        {cartTotal > 50 ? "Free" : "$5.00"}
                      </span>
                    </label>

                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="radio"
                        name="shipping"
                        value="express"
                        checked={shippingMethod === "express"}
                        onChange={() => setShippingMethod("express")}
                        className="h-4 w-4 text-primary focus:ring-primary"
                      />
                      <span className="flex-1 text-sm">Express (2-3 days)</span>
                      <span className="text-sm">$15.00</span>
                    </label>
                  </div>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span>${shippingCost.toFixed(2)}</span>
                </div>
              </div>

              

              <div className="mb-6 border-t border-border pt-4">
                <div className="flex justify-between text-xl font-bold">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>

              <Button
                className="w-full"
                loading={checkoutMutation.isPending}
                onClick={() => checkoutMutation.mutate()}
              >
                Proceed to Checkout
              </Button>

              <Link
                href="/products"
                className="mt-4 block text-center text-primary hover:underline"
              >
                Continue Shopping
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
