// "use client";

// import { useEffect, useState } from "react";
// import { useRouter } from "next/navigation";
// import Link from "next/link";
// import {
//   Users,
//   Store,
//   Package,
//   ShoppingBag,
//   DollarSign,
//   UserRound,
//   ShieldCheck,
//   Clock,
//   ArrowRight,
//   UserCog,
//   ClipboardList,
//   BarChart3,
//   AlertCircle,
//   Settings,
//   CheckCircle,
//   XCircle,
// } from "lucide-react";
// import { authClient } from "@/lib/auth-client";

// type PendingSeller = {
//   _id: string;
//   name: string;
//   email: string;
//   sellerStatus: string;
//   createdAt?: string;
// };

// type PendingProduct = {
//   _id: string;
//   name: string;
//   price: number;
//   oldPrice: number;
//   category: string;
//   condition: string;
//   location: string;
//   image: string;
//   description: string;
//   sellerId: string;
//   status: string;
//   createdAt?: string;
// };

// const stats = [
//   {
//     title: "Total Users",
//     value: "0",
//     description: "Registered marketplace users",
//     icon: Users,
//     color: "bg-blue-50 text-blue-600",
//   },
//   {
//     title: "Total Sellers",
//     value: "0",
//     description: "Registered seller accounts",
//     icon: Store,
//     color: "bg-emerald-50 text-emerald-600",
//   },
//   {
//     title: "Total Products",
//     value: "0",
//     description: "Marketplace product listings",
//     icon: Package,
//     color: "bg-purple-50 text-purple-600",
//   },
//   {
//     title: "Total Orders",
//     value: "0",
//     description: "Customer purchase orders",
//     icon: ShoppingBag,
//     color: "bg-amber-50 text-amber-600",
//   },
//   {
//     title: "Pending Applications",
//     value: "0",
//     description: "Seller approvals waiting",
//     icon: Clock,
//     color: "bg-orange-50 text-orange-600",
//   },
//   {
//     title: "Total Revenue",
//     value: "৳0",
//     description: "Marketplace revenue",
//     icon: DollarSign,
//     color: "bg-rose-50 text-rose-600",
//   },
// ];

// const managementItems = [
//   {
//     title: "Manage Users",
//     description: "View and manage registered users.",
//     icon: Users,
//     color: "bg-blue-50 text-blue-600",
//   },
//   {
//     title: "Manage Sellers",
//     description: "Review seller accounts and applications.",
//     icon: Store,
//     color: "bg-emerald-50 text-emerald-600",
//   },
//   {
//     title: "Manage Products",
//     description: "Review and manage product listings.",
//     icon: Package,
//     color: "bg-purple-50 text-purple-600",
//   },
//   {
//     title: "Manage Orders",
//     description: "Monitor marketplace transactions.",
//     icon: ShoppingBag,
//     color: "bg-amber-50 text-amber-600",
//   },
// ];

// export default function AdminDashboard() {
//   const router = useRouter();
//   const { data: session, isPending } = authClient.useSession();

//   const user = session?.user;

//   // Pending Seller States
//   const [pendingSellers, setPendingSellers] = useState<PendingSeller[]>([]);
//   const [sellersLoading, setSellersLoading] = useState(true);
//   const [sellerActionId, setSellerActionId] = useState<string | null>(null);
//   const [sellerError, setSellerError] = useState("");
//   const [sellerMessage, setSellerMessage] = useState("");

//   // Pending Product States
//   const [pendingProducts, setPendingProducts] = useState<PendingProduct[]>([]);
//   const [productsLoading, setProductsLoading] = useState(true);
//   const [productActionId, setProductActionId] = useState<string | null>(null);
//   const [productError, setProductError] = useState("");
//   const [productMessage, setProductMessage] = useState("");

//   // Admin Role Check
//   useEffect(() => {
//     if (isPending) return;

//     if (!user) {
//       router.replace("/login");
//       return;
//     }

//     if (user.role !== "admin") {
//       router.replace("/");
//     }
//   }, [isPending, user, router]);

//   // Fetch Pending Sellers
//   useEffect(() => {
//     const fetchPendingSellers = async () => {
//       if (isPending) return;

//       if (user?.role !== "admin") {
//         setSellersLoading(false);
//         return;
//       }

//       try {
//         setSellersLoading(true);
//         setSellerError("");

//         const response = await fetch(
//           `${process.env.NEXT_PUBLIC_API_URL}/api/admin/pending-sellers`,
//           {
//             credentials: "include",
//           },
//         );

//         const result = await response.json();

//         if (!response.ok) {
//           throw new Error(result.message || "Failed to load sellers.");
//         }

//         setPendingSellers(result.data || []);
//       } catch (error) {
//         setSellerError(
//           error instanceof Error ? error.message : "Something went wrong.",
//         );
//       } finally {
//         setSellersLoading(false);
//       }
//     };

//     fetchPendingSellers();
//   }, [isPending, user]);

//   // Fetch Pending Products
//   useEffect(() => {
//     const fetchPendingProducts = async () => {
//       if (isPending) return;

//       if (user?.role !== "admin") {
//         setProductsLoading(false);
//         return;
//       }

//       try {
//         setProductsLoading(true);
//         setProductError("");

//         const response = await fetch(
//           `${process.env.NEXT_PUBLIC_API_URL}/api/admin/pending-products`,
//           {
//             credentials: "include",
//           },
//         );

//         const result = await response.json();

//         if (!response.ok) {
//           throw new Error(result.message || "Failed to load products.");
//         }

//         setPendingProducts(result.data || []);
//       } catch (error) {
//         setProductError(
//           error instanceof Error ? error.message : "Something went wrong.",
//         );
//       } finally {
//         setProductsLoading(false);
//       }
//     };

//     fetchPendingProducts();
//   }, [isPending, user]);

//   // Approve or Reject Seller
//   const handleSellerStatus = async (
//     sellerId: string,
//     status: "approved" | "rejected",
//   ) => {
//     try {
//       setSellerActionId(sellerId);
//       setSellerError("");
//       setSellerMessage("");

//       const response = await fetch(
//         `${process.env.NEXT_PUBLIC_API_URL}/api/admin/sellers/${sellerId}/status`,
//         {
//           method: "PATCH",
//           credentials: "include",
//           headers: {
//             "Content-Type": "application/json",
//           },
//           body: JSON.stringify({ status }),
//         },
//       );

//       const result = await response.json();

//       if (!response.ok) {
//         throw new Error(result.message || "Failed to update seller.");
//       }

//       setPendingSellers((previous) =>
//         previous.filter((seller) => seller._id !== sellerId),
//       );

//       setSellerMessage(
//         status === "approved"
//           ? "Seller approved successfully!"
//           : "Seller application rejected successfully!",
//       );
//     } catch (error) {
//       setSellerError(
//         error instanceof Error ? error.message : "Something went wrong.",
//       );
//     } finally {
//       setSellerActionId(null);
//     }
//   };

//   // Approve or Reject Product
//   const handleProductStatus = async (
//     productId: string,
//     status: "approved" | "rejected",
//   ) => {
//     try {
//       setProductActionId(productId);
//       setProductError("");
//       setProductMessage("");

//       const response = await fetch(
//         `${process.env.NEXT_PUBLIC_API_URL}/api/admin/products/${productId}/status`,
//         {
//           method: "PATCH",
//           credentials: "include",
//           headers: {
//             "Content-Type": "application/json",
//           },
//           body: JSON.stringify({ status }),
//         },
//       );

//       const result = await response.json();

//       if (!response.ok) {
//         throw new Error(result.message || "Failed to update product.");
//       }

//       setPendingProducts((previous) =>
//         previous.filter((product) => product._id !== productId),
//       );

//       setProductMessage(
//         status === "approved"
//           ? "Product approved successfully!"
//           : "Product rejected successfully!",
//       );
//     } catch (error) {
//       setProductError(
//         error instanceof Error ? error.message : "Something went wrong.",
//       );
//     } finally {
//       setProductActionId(null);
//     }
//   };

//   if (isPending || !user || user.role !== "admin") {
//     return (
//       <main className="flex min-h-screen items-center justify-center bg-slate-50">
//         <div className="text-center">
//           <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />
//           <p className="mt-4 text-sm font-medium text-slate-500">
//             Loading admin dashboard...
//           </p>
//         </div>
//       </main>
//     );
//   }

//   return (
//     <main className="min-h-screen bg-slate-50">
//       <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">

//         {/* Welcome Section */}
//         <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
//           <div>
//             <p className="mb-2 text-sm font-semibold text-emerald-600">
//               ADMINISTRATION PANEL
//             </p>

//             <h1 className="text-3xl font-extrabold text-slate-900">
//               Welcome back, {user.name?.split(" ")[0]}!
//             </h1>

//             <p className="mt-2 text-sm text-slate-500">
//               Manage your marketplace and monitor Bechedaw activities.
//             </p>
//           </div>

//           <Link
//             href="/"
//             className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700"
//           >
//             <ShoppingBag size={18} />
//             Visit Marketplace
//           </Link>
//         </section>

//         {/* Admin Profile */}
//         <section className="mb-8 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
//           <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
//             <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-2xl font-bold text-emerald-700">
//               {user.name?.charAt(0).toUpperCase() || "A"}
//             </div>

//             <div className="flex-1">
//               <h2 className="text-lg font-bold text-slate-900">
//                 {user.name}
//               </h2>

//               <p className="mt-1 text-sm text-slate-500">{user.email}</p>

//               <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
//                 <ShieldCheck size={14} />
//                 Administrator
//               </span>
//             </div>

//             <div className="flex items-center gap-2 text-sm text-slate-500">
//               <UserRound size={18} />
//               <span>Admin Account</span>
//             </div>
//           </div>
//         </section>

//         {/* Statistics */}
//         <section className="mb-10">
//           <div className="mb-5">
//             <h2 className="text-xl font-bold text-slate-900">
//               Marketplace Overview
//             </h2>

//             <p className="mt-1 text-sm text-slate-500">
//               Monitor your marketplace performance at a glance.
//             </p>
//           </div>

//           <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
//             {stats.map((stat) => {
//               const Icon = stat.icon;

//               return (
//                 <div
//                   key={stat.title}
//                   className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
//                 >
//                   <div className="flex items-center justify-between">
//                     <div
//                       className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}
//                     >
//                       <Icon size={23} />
//                     </div>

//                     <span className="text-2xl font-extrabold text-slate-900">
//                       {stat.value}
//                     </span>
//                   </div>

//                   <h3 className="mt-5 font-bold text-slate-800">
//                     {stat.title}
//                   </h3>

//                   <p className="mt-1 text-xs text-slate-500">
//                     {stat.description}
//                   </p>
//                 </div>
//               );
//             })}
//           </div>
//         </section>

//         {/* Management Section */}
//         <section className="mb-10">
//           <div className="mb-5">
//             <h2 className="text-xl font-bold text-slate-900">
//               Marketplace Management
//             </h2>

//             <p className="mt-1 text-sm text-slate-500">
//               Manage different areas of your marketplace.
//             </p>
//           </div>

//           <div className="grid gap-5 sm:grid-cols-2">
//             {managementItems.map((item) => {
//               const Icon = item.icon;

//               return (
//                 <div
//                   key={item.title}
//                   className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
//                 >
//                   <div className="flex items-start gap-4">
//                     <div
//                       className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${item.color}`}
//                     >
//                       <Icon size={23} />
//                     </div>

//                     <div className="flex-1">
//                       <h3 className="font-bold text-slate-800">
//                         {item.title}
//                       </h3>

//                       <p className="mt-1 text-sm text-slate-500">
//                         {item.description}
//                       </p>

//                       <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-slate-400">
//                         <AlertCircle size={14} />
//                         Management module coming soon
//                       </span>
//                     </div>
//                   </div>
//                 </div>
//               );
//             })}
//           </div>
//         </section>

//         {/* Admin Management Panels */}
//         <section className="grid gap-6 lg:grid-cols-2">

//           {/* Seller Applications */}
//           <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
//             <div className="flex items-center gap-3">
//               <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
//                 <ClipboardList size={22} />
//               </div>

//               <div>
//                 <h2 className="font-bold text-slate-900">
//                   Seller Applications
//                 </h2>

//                 <p className="mt-1 text-xs text-slate-500">
//                   Review and approve seller requests.
//                 </p>
//               </div>
//             </div>

//             <div className="mt-6 space-y-4">
//               {sellerMessage && (
//                 <div className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
//                   {sellerMessage}
//                 </div>
//               )}

//               {sellersLoading ? (
//                 <div className="rounded-xl bg-slate-50 px-5 py-8 text-center">
//                   <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />
//                   <p className="mt-3 text-sm text-slate-500">
//                     Loading seller applications...
//                   </p>
//                 </div>
//               ) : sellerError && pendingSellers.length === 0 ? (
//                 <div className="rounded-xl bg-red-50 px-5 py-6 text-center">
//                   <AlertCircle size={28} className="mx-auto text-red-500" />
//                   <p className="mt-3 text-sm font-medium text-red-600">
//                     {sellerError}
//                   </p>
//                 </div>
//               ) : pendingSellers.length === 0 ? (
//                 <div className="rounded-xl bg-slate-50 px-5 py-8 text-center">
//                   <Clock size={30} className="mx-auto text-amber-500" />
//                   <h3 className="mt-3 font-bold text-slate-800">
//                     No Pending Applications
//                   </h3>
//                   <p className="mt-1 text-sm text-slate-500">
//                     There are currently no seller applications waiting for approval.
//                   </p>
//                 </div>
//               ) : (
//                 <>
//                   {sellerError && (
//                     <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
//                       {sellerError}
//                     </p>
//                   )}

//                   {pendingSellers.map((seller) => (
//                     <div
//                       key={seller._id}
//                       className="rounded-xl border border-slate-100 p-4"
//                     >
//                       <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
//                         <div>
//                           <h3 className="font-bold text-slate-800">
//                             {seller.name}
//                           </h3>

//                           <p className="mt-1 text-sm text-slate-500">
//                             {seller.email}
//                           </p>

//                           <span className="mt-2 inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
//                             Pending Approval
//                           </span>
//                         </div>

//                         {seller.createdAt && (
//                           <p className="text-xs text-slate-400">
//                             Applied:{" "}
//                             {new Date(seller.createdAt).toLocaleDateString()}
//                           </p>
//                         )}
//                       </div>

//                       <div className="mt-4 flex flex-wrap gap-3">
//                         <button
//                           type="button"
//                           disabled={sellerActionId !== null}
//                           onClick={() =>
//                             handleSellerStatus(seller._id, "approved")
//                           }
//                           className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
//                         >
//                           <CheckCircle size={16} />
//                           {sellerActionId === seller._id
//                             ? "Processing..."
//                             : "Approve"}
//                         </button>

//                         <button
//                           type="button"
//                           disabled={sellerActionId !== null}
//                           onClick={() =>
//                             handleSellerStatus(seller._id, "rejected")
//                           }
//                           className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
//                         >
//                           <XCircle size={16} />
//                           Reject
//                         </button>
//                       </div>
//                     </div>
//                   ))}
//                 </>
//               )}
//             </div>
//           </div>

//           {/* Product Approvals */}
//           <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
//             <div className="flex items-center gap-3">
//               <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
//                 <Package size={22} />
//               </div>

//               <div>
//                 <h2 className="font-bold text-slate-900">
//                   Product Approvals
//                 </h2>

//                 <p className="mt-1 text-xs text-slate-500">
//                   Review and approve submitted products.
//                 </p>
//               </div>
//             </div>

//             <div className="mt-6 space-y-4">
//               {productMessage && (
//                 <div className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
//                   {productMessage}
//                 </div>
//               )}

//               {productsLoading ? (
//                 <div className="rounded-xl bg-slate-50 px-5 py-8 text-center">
//                   <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />
//                   <p className="mt-3 text-sm text-slate-500">
//                     Loading pending products...
//                   </p>
//                 </div>
//               ) : productError && pendingProducts.length === 0 ? (
//                 <div className="rounded-xl bg-red-50 px-5 py-6 text-center">
//                   <AlertCircle size={28} className="mx-auto text-red-500" />
//                   <p className="mt-3 text-sm font-medium text-red-600">
//                     {productError}
//                   </p>
//                 </div>
//               ) : pendingProducts.length === 0 ? (
//                 <div className="rounded-xl bg-slate-50 px-5 py-8 text-center">
//                   <Package size={30} className="mx-auto text-purple-500" />
//                   <h3 className="mt-3 font-bold text-slate-800">
//                     No Pending Products
//                   </h3>
//                   <p className="mt-1 text-sm text-slate-500">
//                     There are currently no products waiting for approval.
//                   </p>
//                 </div>
//               ) : (
//                 <>
//                   {productError && (
//                     <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
//                       {productError}
//                     </p>
//                   )}

//                   {pendingProducts.map((product) => (
//                     <div
//                       key={product._id}
//                       className="rounded-xl border border-slate-100 p-4"
//                     >
//                       <div className="flex flex-col gap-4 sm:flex-row">
//                         <img
//                           src={product.image}
//                           alt={product.name}
//                           className="h-28 w-full rounded-xl bg-slate-100 object-cover sm:w-28"
//                         />

//                         <div className="min-w-0 flex-1">
//                           <h3 className="font-bold text-slate-800">
//                             {product.name}
//                           </h3>

//                           <p className="mt-1 text-sm text-slate-500">
//                             {product.category} · {product.condition}
//                           </p>

//                           <p className="mt-2 font-bold text-emerald-700">
//                             ৳{product.price.toLocaleString()}
//                             {product.oldPrice > 0 && (
//                               <span className="ml-2 text-xs font-normal text-slate-400 line-through">
//                                 ৳{product.oldPrice.toLocaleString()}
//                               </span>
//                             )}
//                           </p>

//                           <p className="mt-1 text-xs text-slate-500">
//                             Location: {product.location}
//                           </p>

//                           <span className="mt-2 inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
//                             Pending Approval
//                           </span>
//                         </div>
//                       </div>

//                       <p className="mt-3 text-sm leading-6 text-slate-600">
//                         {product.description}
//                       </p>

//                       {product.createdAt && (
//                         <p className="mt-2 text-xs text-slate-400">
//                           Submitted:{" "}
//                           {new Date(product.createdAt).toLocaleDateString()}
//                         </p>
//                       )}

//                       <div className="mt-4 flex flex-wrap gap-3">
//                         <button
//                           type="button"
//                           disabled={
//                             productActionId !== null || sellerActionId !== null
//                           }
//                           onClick={() =>
//                             handleProductStatus(product._id, "approved")
//                           }
//                           className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
//                         >
//                           <CheckCircle size={16} />
//                           {productActionId === product._id
//                             ? "Processing..."
//                             : "Approve"}
//                         </button>

//                         <button
//                           type="button"
//                           disabled={
//                             productActionId !== null || sellerActionId !== null
//                           }
//                           onClick={() =>
//                             handleProductStatus(product._id, "rejected")
//                           }
//                           className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
//                         >
//                           <XCircle size={16} />
//                           Reject
//                         </button>
//                       </div>
//                     </div>
//                   ))}
//                 </>
//               )}
//             </div>
//           </div>

//           {/* Quick Actions */}
//           <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
//             <div className="flex items-center gap-3">
//               <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
//                 <BarChart3 size={22} />
//               </div>

//               <div>
//                 <h2 className="font-bold text-slate-900">
//                   Quick Actions
//                 </h2>

//                 <p className="mt-1 text-xs text-slate-500">
//                   Administrative shortcuts.
//                 </p>
//               </div>
//             </div>

//             <div className="mt-6 space-y-3">
//               <div className="flex items-center justify-between rounded-xl border border-slate-100 p-4">
//                 <div className="flex items-center gap-3">
//                   <UserCog size={19} className="text-blue-600" />
//                   <span className="text-sm font-semibold text-slate-700">
//                     User Management
//                   </span>
//                 </div>

//                 <span className="text-xs text-slate-400">
//                   Coming soon
//                 </span>
//               </div>

//               <div className="flex items-center justify-between rounded-xl border border-slate-100 p-4">
//                 <div className="flex items-center gap-3">
//                   <Store size={19} className="text-emerald-600" />
//                   <span className="text-sm font-semibold text-slate-700">
//                     Seller Approvals
//                   </span>
//                 </div>

//                 <span className="text-xs font-semibold text-emerald-600">
//                   {pendingSellers.length} Pending
//                 </span>
//               </div>

//               <div className="flex items-center justify-between rounded-xl border border-slate-100 p-4">
//                 <div className="flex items-center gap-3">
//                   <Package size={19} className="text-purple-600" />
//                   <span className="text-sm font-semibold text-slate-700">
//                     Product Approvals
//                   </span>
//                 </div>

//                 <span className="text-xs font-semibold text-purple-600">
//                   {pendingProducts.length} Pending
//                 </span>
//               </div>

//               <div className="flex items-center justify-between rounded-xl border border-slate-100 p-4">
//                 <div className="flex items-center gap-3">
//                   <Settings size={19} className="text-purple-600" />
//                   <span className="text-sm font-semibold text-slate-700">
//                     Marketplace Settings
//                   </span>
//                 </div>

//                 <span className="text-xs text-slate-400">
//                   Coming soon
//                 </span>
//               </div>

//               <Link
//                 href="/"
//                 className="flex items-center justify-between rounded-xl border border-slate-100 p-4 transition hover:border-emerald-200 hover:bg-emerald-50"
//               >
//                 <span className="text-sm font-semibold text-slate-700">
//                   View Marketplace
//                 </span>

//                 <ArrowRight size={17} className="text-slate-400" />
//               </Link>
//             </div>
//           </div>
//         </section>
//       </div>
//     </main>
//   );
// }





"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertCircle,
  Ban,
  CheckCircle,
  CircleDollarSign,
  ClipboardList,
  Folder,
  LayoutDashboard,
  Loader2,
  Package,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingCart,
  Store,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Row = {
  _id: string;
  id?: string;
  name?: string;
  title?: string;
  email?: string;
  role?: string;
  sellerStatus?: string;
  status?: string;
  isBlocked?: boolean;
  isActive?: boolean;
  category?: string;
  productName?: string;
  amount?: number;
  totalPrice?: number;
  price?: number;
  paymentStatus?: string;
  transactionId?: string;
  stripeSessionId?: string;
  paymentIntentId?: string;
  createdAt?: string;
  description?: string;
};

type Stats = {
  totalUsers: number;
  totalSellers: number;
  totalBuyers: number;
  totalProducts: number;
  pendingProducts: number;
  approvedProducts: number;
  pendingSellers: number;
  totalOrders: number;
  paidOrders: number;
  blockedUsers: number;
  totalRevenue: number;
};

type Tab =
  | "overview"
  | "users"
  | "sellers"
  | "products"
  | "categories"
  | "orders"
  | "transactions";

const emptyStats: Stats = {
  totalUsers: 0,
  totalSellers: 0,
  totalBuyers: 0,
  totalProducts: 0,
  pendingProducts: 0,
  approvedProducts: 0,
  pendingSellers: 0,
  totalOrders: 0,
  paidOrders: 0,
  blockedUsers: 0,
  totalRevenue: 0,
};

const tabs: {
  id: Tab;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "users", label: "Users", icon: Users },
  { id: "sellers", label: "Sellers", icon: Store },
  { id: "products", label: "Products", icon: Package },
  { id: "categories", label: "Categories", icon: Folder },
  { id: "orders", label: "Orders", icon: ShoppingCart },
  { id: "transactions", label: "Transactions", icon: CircleDollarSign },
];

function getRows(result: unknown): Row[] {
  if (!result || typeof result !== "object") return [];

  const response = result as Record<string, unknown>;
  const value =
    response.data ??
    response.users ??
    response.products ??
    response.sellers ??
    response.orders ??
    response.categories ??
    response.transactions;

  if (Array.isArray(value)) return value as Row[];

  if (value && typeof value === "object") {
    const nested = value as Record<string, unknown>;
    if (Array.isArray(nested.items)) return nested.items as Row[];
    if (Array.isArray(nested.results)) return nested.results as Row[];
  }

  return [];
}

function formatMoney(value?: number) {
  return `৳${(value || 0).toLocaleString("en-BD")}`;
}

function formatDate(value?: string) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function StatusBadge({ value }: { value?: string }) {
  const status = value || "unknown";
  const normalized = status.toLowerCase();

  const styles: Record<string, string> = {
    approved: "bg-emerald-50 text-emerald-700",
    active: "bg-emerald-50 text-emerald-700",
    paid: "bg-emerald-50 text-emerald-700",
    delivered: "bg-emerald-50 text-emerald-700",
    confirmed: "bg-blue-50 text-blue-700",
    shipped: "bg-blue-50 text-blue-700",
    pending: "bg-amber-50 text-amber-700",
    rejected: "bg-red-50 text-red-700",
    cancelled: "bg-red-50 text-red-700",
    suspended: "bg-red-50 text-red-700",
    failed: "bg-red-50 text-red-700",
    blocked: "bg-red-50 text-red-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
        styles[normalized] || "bg-slate-100 text-slate-600"
      }`}
    >
      {status}
    </span>
  );
}

function SectionHeader({
  title,
  description,
  count,
}: {
  title: string;
  description: string;
  count: number;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-xl font-bold text-slate-900">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>

      <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700">
        {count} Records
      </span>
    </div>
  );
}

function SearchInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="relative max-w-md">
      <Search
        size={17}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
      />

      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search records..."
        className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
      />
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex min-h-32 flex-col items-center justify-center gap-2 p-6 text-center text-slate-400">
      <ClipboardList size={28} />
      <p className="text-sm">{message}</p>
    </div>
  );
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const { data: session, isPending: sessionLoading } =
    authClient.useSession();

  const currentUser = session?.user as
    | { id: string; role?: string }
    | undefined;

  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [stats, setStats] = useState<Stats>(emptyStats);

  const [users, setUsers] = useState<Row[]>([]);
  const [sellers, setSellers] = useState<Row[]>([]);
  const [products, setProducts] = useState<Row[]>([]);
  const [categories, setCategories] = useState<Row[]>([]);
  const [orders, setOrders] = useState<Row[]>([]);
  const [transactions, setTransactions] = useState<Row[]>([]);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [categoryName, setCategoryName] = useState("");

  const apiRequest = useCallback(
    async (path: string, options: RequestInit = {}) => {
      const response = await fetch(`${API_URL}${path}`, {
        ...options,
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...options.headers,
        },
      });

      const result: unknown = await response.json().catch(() => ({}));

      if (!response.ok) {
        const message =
          result &&
          typeof result === "object" &&
          "message" in result &&
          typeof result.message === "string"
            ? result.message
            : "Request failed. Please try again.";

        throw new Error(message);
      }

      return result;
    },
    [],
  );

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    const tasks = [
      {
        path: "/api/admin/stats",
        action: (result: unknown) => {
          if (
            result &&
            typeof result === "object" &&
            "data" in result &&
            result.data &&
            typeof result.data === "object"
          ) {
            setStats({
              ...emptyStats,
              ...(result.data as Partial<Stats>),
            });
          }
        },
      },
      {
        path: "/api/admin/users?page=1&limit=100",
        action: (result: unknown) => setUsers(getRows(result)),
      },
      {
        path: "/api/admin/sellers",
        action: (result: unknown) => setSellers(getRows(result)),
      },
      {
        path: "/api/admin/products",
        action: (result: unknown) => setProducts(getRows(result)),
      },
      {
        path: "/api/admin/categories",
        action: (result: unknown) => setCategories(getRows(result)),
      },
      {
        path: "/api/admin/orders",
        action: (result: unknown) => setOrders(getRows(result)),
      },
      {
        path: "/api/admin/transactions?page=1&limit=100",
        action: (result: unknown) =>
          setTransactions(getRows(result)),
      },
    ];

    const results = await Promise.allSettled(
      tasks.map(async (task) => {
        const result = await apiRequest(task.path);
        task.action(result);
      }),
    );

    const failed = results.filter(
      (result) => result.status === "rejected",
    );

    if (failed.length > 0) {
      const firstFailure = failed[0];

      setError(
        firstFailure.status === "rejected"
          ? firstFailure.reason instanceof Error
            ? firstFailure.reason.message
            : "Some dashboard information could not be loaded."
          : "",
      );
    }

    setLoading(false);
  }, [apiRequest]);

  useEffect(() => {
    if (sessionLoading) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    if (currentUser?.role !== "admin") {
      router.replace("/");
      return;
    }

    const timer = window.setTimeout(() => {
      void loadDashboard();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [
    sessionLoading,
    session,
    currentUser?.role,
    router,
    loadDashboard,
  ]);

  const performAction = async (
    path: string,
    method: string,
    body?: Record<string, unknown>,
  ) => {
    setSaving(true);
    setError("");
    setNotice("");

    try {
      await apiRequest(path, {
        method,
        body: body ? JSON.stringify(body) : undefined,
      });

      setNotice("Operation completed successfully.");
      await loadDashboard();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setSaving(false);
    }
  };

  const updateSeller = (id: string, status: string) =>
    performAction(`/api/admin/sellers/${id}/status`, "PATCH", {
      status,
    });

  const updateProduct = (id: string, status: string) =>
    performAction(`/api/admin/products/${id}/status`, "PATCH", {
      status,
    });

  const updateUserRole = (id: string, role: string) =>
    performAction(`/api/admin/users/${id}/role`, "PATCH", {
      role,
    });

  const toggleBlock = (user: Row) =>
    performAction(`/api/admin/users/${user._id}/block`, "PATCH", {
      isBlocked: !user.isBlocked,
    });

  const updateOrder = (id: string, status: string) =>
    performAction(`/api/admin/orders/${id}/status`, "PATCH", {
      status,
    });

  const addCategory = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    const name = categoryName.trim();
    if (!name) return;

    await performAction("/api/admin/categories", "POST", { name });
    setCategoryName("");
  };

  const deleteCategory = (category: Row) => {
    if (category._id.startsWith("legacy-")) {
      setError(
        "Existing product categories cannot be deleted here.",
      );
      return;
    }

    if (!window.confirm(`Delete category "${category.name}"?`)) {
      return;
    }

    void performAction(
      `/api/admin/categories/${category._id}`,
      "DELETE",
    );
  };

  const query = search.toLowerCase();

  const filteredUsers = users.filter(
    (user) =>
      (user.name || "").toLowerCase().includes(query) ||
      (user.email || "").toLowerCase().includes(query) ||
      (user.role || "").toLowerCase().includes(query),
  );

  const filteredSellers = sellers.filter(
    (seller) =>
      (seller.name || "").toLowerCase().includes(query) ||
      (seller.email || "").toLowerCase().includes(query),
  );

  const filteredProducts = products.filter(
    (product) =>
      (product.name || "").toLowerCase().includes(query) ||
      (product.category || "").toLowerCase().includes(query),
  );

  const filteredOrders = orders.filter(
    (order) =>
      (order.productName || "").toLowerCase().includes(query) ||
      order._id.toLowerCase().includes(query),
  );

  if (
    sessionLoading ||
    !session?.user ||
    currentUser?.role !== "admin"
  ) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Users",
      value: stats.totalUsers,
      icon: Users,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Total Sellers",
      value: stats.totalSellers,
      icon: Store,
      color: "bg-purple-50 text-purple-600",
    },
    {
      label: "Total Buyers",
      value: stats.totalBuyers,
      icon: Users,
      color: "bg-cyan-50 text-cyan-600",
    },
    {
      label: "Total Products",
      value: stats.totalProducts,
      icon: Package,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Total Orders",
      value: stats.totalOrders,
      icon: ShoppingCart,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Paid Orders",
      value: stats.paidOrders,
      icon: CheckCircle,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Pending Sellers",
      value: stats.pendingSellers,
      icon: Store,
      color: "bg-orange-50 text-orange-600",
    },
    {
      label: "Blocked Users",
      value: stats.blockedUsers,
      icon: Ban,
      color: "bg-red-50 text-red-600",
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-emerald-600">
              <ShieldCheck size={17} />
              Bechedaw Administration
            </div>

            <h1 className="text-3xl font-bold text-slate-900">
              Admin Dashboard
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage your marketplace from one place.
            </p>
          </div>

          <button
            onClick={() => void loadDashboard()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh Data
          </button>
        </div>

        {error && (
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <span>{error}</span>
            <button
              onClick={() => setError("")}
              className="ml-auto"
              aria-label="Close error"
            >
              <XCircle size={18} />
            </button>
          </div>
        )}

        {notice && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            <CheckCircle size={18} />
            {notice}
            <button
              onClick={() => setNotice("")}
              className="ml-auto"
              aria-label="Close notification"
            >
              <XCircle size={18} />
            </button>
          </div>
        )}

        <div className="mb-7 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
          <div className="flex min-w-max gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;

              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSearch("");
                  }}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    activeTab === tab.id
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <Icon size={17} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {activeTab === "overview" && (
          <>
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Marketplace Overview
                </h2>
                <p className="text-sm text-slate-500">
                  Live statistics from your database
                </p>
              </div>

              {loading && (
                <Loader2 className="animate-spin text-emerald-600" />
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {statCards.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-slate-500">
                          {stat.label}
                        </p>
                        <p className="mt-2 text-3xl font-bold text-slate-900">
                          {stat.value.toLocaleString()}
                        </p>
                      </div>

                      <div className={`rounded-xl p-3 ${stat.color}`}>
                        <Icon size={22} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="mb-5 font-bold text-slate-900">
                  Product Status
                </h3>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">
                      Approved Products
                    </span>
                    <strong className="text-emerald-600">
                      {stats.approvedProducts}
                    </strong>
                  </div>

                  <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{
                        width: `${
                          stats.totalProducts > 0
                            ? Math.min(
                                100,
                                (stats.approvedProducts /
                                  stats.totalProducts) *
                                  100,
                              )
                            : 0
                        }%`,
                      }}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">
                      Pending Products
                    </span>
                    <strong className="text-amber-600">
                      {stats.pendingProducts}
                    </strong>
                  </div>

                  <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-amber-400"
                      style={{
                        width: `${
                          stats.totalProducts > 0
                            ? Math.min(
                                100,
                                (stats.pendingProducts /
                                  stats.totalProducts) *
                                  100,
                              )
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="mb-2 font-bold text-slate-900">
                  Marketplace Revenue
                </h3>

                <p className="text-3xl font-bold text-emerald-600">
                  {formatMoney(stats.totalRevenue)}
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  Total revenue from paid transactions
                </p>

                <div className="mt-5 flex items-center gap-2 text-sm text-slate-600">
                  <Activity size={17} className="text-emerald-600" />
                  {stats.paidOrders} paid orders recorded
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === "users" && (
          <section>
            <SectionHeader
              title="User Management"
              description="Search users, change roles and manage account access."
              count={users.length}
            />

            <SearchInput value={search} onChange={setSearch} />

            <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full min-w-187.5 text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">User</th>
                    <th className="px-5 py-4">Role</th>
                    <th className="px-5 py-4">Account</th>
                    <th className="px-5 py-4">Joined</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((user) => (
                    <tr key={user._id}>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">
                          {user.name || "Unnamed User"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {user.email || "No email"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <select
                          value={user.role || "user"}
                          disabled={
                            saving || user._id === currentUser?.id
                          }
                          onChange={(event) =>
                            void updateUserRole(
                              user._id,
                              event.target.value,
                            )
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm"
                        >
                          <option value="user">User</option>
                          <option value="seller">Seller</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge
                          value={user.isBlocked ? "blocked" : "active"}
                        />
                      </td>

                      <td className="px-5 py-4 text-slate-500">
                        {formatDate(user.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <button
                          disabled={
                            saving || user._id === currentUser?.id
                          }
                          onClick={() => void toggleBlock(user)}
                          className={`rounded-lg px-3 py-2 text-xs font-semibold disabled:opacity-40 ${
                            user.isBlocked
                              ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              : "bg-red-50 text-red-700 hover:bg-red-100"
                          }`}
                        >
                          {user.isBlocked ? "Unblock" : "Block"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredUsers.length === 0 && (
                <EmptyState message="No users found." />
              )}
            </div>
          </section>
        )}

        {activeTab === "sellers" && (
          <section>
            <SectionHeader
              title="Seller Management"
              description="Review seller applications and manage seller accounts."
              count={sellers.length}
            />

            <SearchInput value={search} onChange={setSearch} />

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {filteredSellers.map((seller) => (
                <div
                  key={seller._id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-slate-900">
                        {seller.name || "Seller"}
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {seller.email}
                      </p>
                    </div>

                    <StatusBadge
                      value={seller.sellerStatus || seller.status}
                    />
                  </div>

                  <p className="mt-3 text-xs text-slate-400">
                    Joined: {formatDate(seller.createdAt)}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <button
                      disabled={saving}
                      onClick={() =>
                        void updateSeller(seller._id, "approved")
                      }
                      className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      Approve
                    </button>

                    <button
                      disabled={saving}
                      onClick={() =>
                        void updateSeller(seller._id, "rejected")
                      }
                      className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                    >
                      Reject
                    </button>

                    <button
                      disabled={saving}
                      onClick={() =>
                        void updateSeller(seller._id, "suspended")
                      }
                      className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-100 disabled:opacity-50"
                    >
                      Suspend
                    </button>
                  </div>
                </div>
              ))}

              {filteredSellers.length === 0 && (
                <EmptyState message="No sellers found." />
              )}
            </div>
          </section>
        )}

        {activeTab === "products" && (
          <section>
            <SectionHeader
              title="Product Management"
              description="Approve or reject marketplace product listings."
              count={products.length}
            />

            <SearchInput value={search} onChange={setSearch} />

            <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full min-w-187.5 text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Product</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Price</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredProducts.map((product) => (
                    <tr key={product._id}>
                      <td className="px-5 py-4 font-semibold text-slate-900">
                        {product.name || product.title || "Product"}
                      </td>

                      <td className="px-5 py-4 text-slate-500">
                        {product.category || "—"}
                      </td>

                      <td className="px-5 py-4 font-semibold">
                        {formatMoney(product.price)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge value={product.status} />
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex gap-2">
                          <button
                            disabled={saving}
                            onClick={() =>
                              void updateProduct(product._id, "approved")
                            }
                            className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                          >
                            Approve
                          </button>

                          <button
                            disabled={saving}
                            onClick={() =>
                              void updateProduct(product._id, "rejected")
                            }
                            className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredProducts.length === 0 && (
                <EmptyState message="No products found." />
              )}
            </div>
          </section>
        )}

        {activeTab === "categories" && (
          <section>
            <SectionHeader
              title="Category Management"
              description="Create and manage marketplace product categories."
              count={categories.length}
            />

            <form
              onSubmit={addCategory}
              className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row"
            >
              <input
                value={categoryName}
                onChange={(event) => setCategoryName(event.target.value)}
                placeholder="Enter new category name"
                required
                className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500"
              />

              <button
                type="submit"
                disabled={saving || !categoryName.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <Plus size={17} />
                Add Category
              </button>
            </form>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => (
                <div
                  key={category._id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-slate-900">
                      {category.name || "Unnamed Category"}
                    </h3>
                    <p className="mt-1 text-xs text-slate-400">
                      {category._id.startsWith("legacy-")
                        ? "Existing product category"
                        : "Managed category"}
                    </p>
                  </div>

                  <button
                    onClick={() => deleteCategory(category)}
                    disabled={
                      saving || category._id.startsWith("legacy-")
                    }
                    title="Delete category"
                    className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              ))}

              {categories.length === 0 && (
                <EmptyState message="No categories found." />
              )}
            </div>
          </section>
        )}

        {activeTab === "orders" && (
          <section>
            <SectionHeader
              title="Order Management"
              description="Monitor marketplace orders and update order status."
              count={orders.length}
            />

            <SearchInput value={search} onChange={setSearch} />

            <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full min-w-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Order ID</th>
                    <th className="px-5 py-4">Product</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Payment</th>
                    <th className="px-5 py-4">Order Status</th>
                    <th className="px-5 py-4">Update Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredOrders.map((order) => (
                    <tr key={order._id}>
                      <td className="px-5 py-4 font-mono text-xs text-slate-500">
                        {order._id.slice(-8)}
                      </td>

                      <td className="px-5 py-4 font-semibold text-slate-900">
                        {order.productName || "Product"}
                      </td>

                      <td className="px-5 py-4 font-semibold">
                        {formatMoney(order.totalPrice)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge value={order.paymentStatus} />
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge value={order.status} />
                      </td>

                      <td className="px-5 py-4">
                        <select
                          value={order.status || "confirmed"}
                          disabled={saving}
                          onChange={(event) =>
                            void updateOrder(
                              order._id,
                              event.target.value,
                            )
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs"
                        >
                          <option value="confirmed">Confirmed</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredOrders.length === 0 && (
                <EmptyState message="No orders found." />
              )}
            </div>
          </section>
        )}

        {activeTab === "transactions" && (
          <section>
            <SectionHeader
              title="Payment Transactions"
              description="Review payment records received from Stripe."
              count={transactions.length}
            />

            <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full min-w-187.5 text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Transaction</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Payment Reference</th>
                    <th className="px-5 py-4">Date</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {transactions.map((transaction) => (
                    <tr key={transaction._id}>
                      <td className="px-5 py-4 font-mono text-xs text-slate-500">
                        {transaction._id.slice(-8)}
                      </td>

                      <td className="px-5 py-4 font-semibold text-slate-900">
                        {formatMoney(transaction.amount)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge value={transaction.status} />
                      </td>

                      <td className="max-w-62.5 truncate px-5 py-4 font-mono text-xs text-slate-500">
                        {transaction.transactionId ||
                          transaction.paymentIntentId ||
                          transaction.stripeSessionId ||
                          "—"}
                      </td>

                      <td className="px-5 py-4 text-slate-500">
                        {formatDate(transaction.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {transactions.length === 0 && (
                <EmptyState message="No transactions found." />
              )}
            </div>
          </section>
        )}

        <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-5 text-xs text-slate-400">
          <span>Bechedaw Admin Panel</span>
          <span>Marketplace Management</span>
        </div>
      </div>
    </main>
  );
}
