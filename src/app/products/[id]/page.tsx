export const instant = false;
import { notFound } from "next/navigation";
import { products } from "@/constants/products";
import ProductDetailsClient from "./ProductDetailsClient";


interface ProductDetailsPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductDetailsPage({
  params,
}: ProductDetailsPageProps) {
  const { id } = await params;
  const productId = Number(id);

  const product = products.find((item) => item.id === productId);

  if (!product) {
    notFound();
  }

  return <ProductDetailsClient product={product} />;
}
