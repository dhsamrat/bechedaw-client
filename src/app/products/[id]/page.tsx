
export const instant = false;

import { notFound } from "next/navigation";
import ProductDetailsClient from "./ProductDetailsClient";
import type { Product } from "@/constants/products";

interface ProductDetailsPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductDetailsPage({
  params,
}: ProductDetailsPageProps) {
  const { id } = await params;

  let product: Product;

  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/products/${id}`,
      {
        cache: "no-store",
      },
    );

    if (response.status === 404 || response.status === 400) {
      notFound();
    }

    if (!response.ok) {
      throw new Error("Failed to fetch product.");
    }

    const result = (await response.json()) as {
      success: boolean;
      message?: string;
      data?: Product & { _id: string };
    };

    if (!result.success || !result.data) {
      notFound();
    }

    product = {
      ...result.data,
      id: String(result.data._id),
    };
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "digest" in error
    ) {
      throw error;
    }

    console.error("Failed to load product details:", error);

    throw new Error(
      "Unable to load product details. Please try again.",
    );
  }

  return <ProductDetailsClient product={product} />;
}