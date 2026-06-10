import { useNavigate } from "react-router";
import { ArrowLeft, Filter, SlidersHorizontal } from "lucide-react";
import { ProductCard } from "../../components/ProductCard";

const PRODUCTS = [
  { id: "1", name: "Premium California Almonds", price: 699, rating: 4.8, reviews: 1842, image: "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=600&q=80" },
  { id: "2", name: "Premium Cashews", price: 899, rating: 4.9, reviews: 1320, image: "https://images.unsplash.com/photo-1563412885-139e4045eb22?auto=format&fit=crop&w=600&q=80" },
  { id: "3", name: "Pistachios Premium", price: 1199, rating: 4.7, reviews: 1048, image: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80" },
  { id: "4", name: "Kashmiri Walnuts", price: 799, rating: 5.0, reviews: 760, image: "https://images.unsplash.com/photo-1573049004188-5df7bc387da5?auto=format&fit=crop&w=600&q=80" }
];

export default function ProductListingScreen() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col bg-gray-50 min-h-full pb-safe">
      <div className="bg-white pt-12 pb-4 px-5 flex items-center sticky top-0 z-10 shadow-sm">
        <button onClick={() => navigate(-1)} className="text-gray-900">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-xl font-bold text-gray-900 mx-auto">Products</h1>
        <div className="flex space-x-2">
          <button className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-900">
            <SlidersHorizontal size={18} />
          </button>
          <button className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-900">
            <Filter size={18} />
          </button>
        </div>
      </div>

      <div className="p-5 flex-1 overflow-y-auto">
        <div className="flex gap-2 mb-6 overflow-x-auto no-scrollbar pb-2">
          {["All", "Almonds", "Cashews", "Pistachios", "Walnuts"].map((cat, i) => (
            <button key={i} className={`px-5 py-2 rounded-full text-sm font-medium flex-shrink-0 ${i === 0 ? "bg-amber-600 text-white" : "bg-white text-gray-600 border border-gray-200"}`}>
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-4">
          {PRODUCTS.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
          {PRODUCTS.map(product => (
            <ProductCard key={product.id + "copy"} product={{...product, id: product.id+"copy"}} />
          ))}
        </div>
      </div>
    </div>
  );
}
