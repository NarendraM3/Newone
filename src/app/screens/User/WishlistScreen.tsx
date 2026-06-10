import { useNavigate } from "react-router";
import { ArrowLeft, Trash2, ShoppingBag } from "lucide-react";
import { ProductCard } from "../../components/ProductCard";

const PRODUCTS = [
  { id: "1", name: "Premium California Almonds", price: 699, rating: 4.8, reviews: 1842, image: "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=600&q=80" },
  { id: "2", name: "Premium Cashews", price: 899, rating: 4.9, reviews: 1320, image: "https://images.unsplash.com/photo-1563412885-139e4045eb22?auto=format&fit=crop&w=600&q=80" }
];

export default function WishlistScreen() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col bg-gray-50 min-h-full pb-safe">
      <div className="bg-white pt-12 pb-4 px-5 flex items-center sticky top-0 z-10 shadow-sm">
        <button onClick={() => navigate(-1)} className="text-gray-900">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-xl font-bold text-gray-900 mx-auto pr-6">My Wishlist</h1>
      </div>

      <div className="p-5 flex-1 overflow-y-auto">
        <div className="grid grid-cols-2 gap-4">
          {PRODUCTS.map(product => (
            <div key={product.id} className="relative">
              <ProductCard product={product} />
              <button className="absolute top-2 right-2 w-8 h-8 bg-red-50 text-red-500 rounded-full flex items-center justify-center z-10">
                <Trash2 size={16} />
              </button>
              <button className="absolute bottom-16 right-2 w-8 h-8 bg-amber-600 text-white rounded-full flex items-center justify-center z-10 shadow-md">
                <ShoppingBag size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
