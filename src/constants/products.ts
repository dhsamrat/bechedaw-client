
export interface Product {
  id: string | number;
  _id?: string;
  name: string;
  price: number;
  oldPrice: number;
  category: string;
  condition: string;
  location: string;
  image: string;
  description: string;
  sellerId?: string;
  status?: "pending" | "approved" | "rejected";
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export const products: Product[] = [
  {
    id: 1,
    name: "Apple iPhone 13 Pro",
    price: 52000,
    oldPrice: 65000,
    category: "Mobile Phones",
    condition: "Used - Like New",
    location: "Chattogram",
    image: "https://images.unsplash.com/photo-1632633173522-6baad8a0b4b2?w=700",
    description: "Apple iPhone 13 Pro in excellent condition. Smooth performance, premium camera quality, and reliable battery life. A great choice for everyday use.",
  },
  {
    id: 2,
    name: "MacBook Air M2",
    price: 85000,
    oldPrice: 95000,
    category: "Electronics",
    condition: "Used - Excellent",
    location: "Dhaka",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=700",
    description: "MacBook Air with Apple M2 chip. Lightweight design, excellent performance, and ideal for study, office work, and development.",
  },
  {
    id: 3,
    name: "Modern Casual Sneakers",
    price: 1800,
    oldPrice: 2500,
    category: "Fashion",
    condition: "Brand New",
    location: "Chattogram",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700",
    description: "Comfortable and stylish casual sneakers suitable for everyday activities. Brand-new condition with a modern design.",
  },
  {
    id: 4,
    name: "Comfortable Living Room Sofa",
    price: 18500,
    oldPrice: 22000,
    category: "Home & Living",
    condition: "Used - Good",
    location: "Sylhet",
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=700",
    description: "A comfortable living room sofa with a modern design. Suitable for home decoration and everyday family use.",
  },
  {
    id: 5,
    name: "Canon EOS DSLR Camera",
    price: 38000,
    oldPrice: 45000,
    category: "Electronics",
    condition: "Used - Like New",
    location: "Dhaka",
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=700",
    description: "Canon DSLR camera in like-new condition. Suitable for photography enthusiasts, content creators, and beginners.",
  },
  {
    id: 6,
    name: "Mountain Bicycle",
    price: 12500,
    oldPrice: 15000,
    category: "Sports",
    condition: "Used - Good",
    location: "Chattogram",
    image: "https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=700",
    description: "A mountain bicycle suitable for exercise, commuting, and outdoor adventures. Good overall condition.",
  },
  {
    id: 7,
    name: "Classic Wrist Watch",
    price: 3200,
    oldPrice: 4000,
    category: "Fashion",
    condition: "Brand New",
    location: "Rajshahi",
    image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=700",
    description: "A classic wristwatch with an elegant design. Perfect for everyday wear and special occasions.",
  },
  {
    id: 8,
    name: "Programming Books Bundle",
    price: 1500,
    oldPrice: 2000,
    category: "Books",
    condition: "Used - Good",
    location: "Dhaka",
    image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=700",
    description: "A useful collection of programming books for learners who want to improve their coding and software development skills.",
  },
];
