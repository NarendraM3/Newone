import { Search, Bell, Grid, Zap, TrendingUp } from "lucide-react";
import { Link } from "react-router";
import { ProductCard } from "../../components/ProductCard";

const CATEGORIES = [
  { id: 1, name: "Almonds", icon: "🌰", color: "bg-amber-100" },
  { id: 2, name: "Cashews", icon: "🥜", color: "bg-yellow-100" },
  { id: 3, name: "Pistachios", icon: "🟢", color: "bg-green-100" },
  { id: 4, name: "Walnuts", icon: "🧠", color: "bg-orange-100" },
  { id: 5, name: "Dates", icon: "🌴", color: "bg-rose-100" },
];

const PRODUCTS = [
  {
    id: "1",
    name: "Premium California Almonds",
    price: 699,
    originalPrice: 899,
    rating: 4.8,
    reviews: 1842,
    image: "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=600&q=80",
    discount: 22
  },
  {
    id: "2",
    name: "Premium Cashews",
    price: 899,
    rating: 4.9,
    reviews: 1320,
    image: "https://images.unsplash.com/photo-1563412885-139e4045eb22?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "3",
    name: "Pistachios Premium",
    price: 1199,
    originalPrice: 1499,
    rating: 4.7,
    reviews: 1048,
    image: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80",
    discount: 20
  },
  {
    id: "4",
    name: "Medjool Dates",
    price: 649,
    rating: 5.0,
    reviews: 624,
    image: "https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?auto=format&fit=crop&w=600&q=80",
  }
];

export default function HomeScreen() {
  return (
    <div className="flex flex-col bg-gray-50 min-h-full">
      {/* Header */}
      <div className="bg-white pt-12 pb-4 px-5 rounded-b-3xl shadow-sm z-10 sticky top-0">
        <div className="flex justify-between items-center mb-5">
          <div>
          <p className="text-sm text-gray-500 font-medium">Deliver to</p>
          <div className="flex items-center text-gray-900 font-bold">
            Mumbai, India <span className="ml-1 text-[10px]">▼</span>
          </div>
          </div>
          <div className="flex space-x-3">
            <Link to="/notifications" className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center relative">
              <Bell size={20} className="text-gray-700" />
              <div className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></div>
            </Link>
          </div>
        </div>

        <Link to="/search" className="flex items-center bg-gray-100 rounded-2xl h-12 px-4 text-gray-400">
          <Search size={20} />
          <span className="ml-3 text-sm">Search dry fruits...</span>
        </Link>
      </div>

      <div className="px-5 py-6 space-y-8">
        {/* Promo Banner */}
        <div className="relative rounded-3xl overflow-hidden h-40 shadow-lg">
          <img src="https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&w=600&q=80" alt="Promo" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-transparent flex flex-col justify-center px-6">
            <h2 className="text-white text-2xl font-bold w-1/2 leading-tight">Dry Fruit Sale!</h2>
            <p className="text-white/80 text-sm mt-1 mb-3">Up to 40% OFF</p>
            <button className="bg-white text-gray-900 text-xs font-bold px-4 py-2 rounded-full w-max">
              Shop Now
            </button>
          </div>
        </div>

        {/* Categories */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-gray-900 text-lg">Categories</h3>
            <Link to="/products" className="text-amber-600 text-sm font-medium">See All</Link>
          </div>
          <div className="flex space-x-4 overflow-x-auto no-scrollbar pb-2">
            {CATEGORIES.map(cat => (
              <div key={cat.id} className="flex flex-col items-center space-y-2 min-w-[64px]">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl ${cat.color}`}>
                  {cat.icon}
                </div>
                <span className="text-xs font-medium text-gray-700">{cat.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Featured Section */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-gray-900 text-lg flex items-center">
              <Zap className="mr-2 text-amber-500 fill-amber-500" size={18} />
              Premium Selection
            </h3>
            <div className="flex items-center space-x-1 text-xs font-bold">
              <span className="bg-amber-100 text-amber-600 px-1.5 py-0.5 rounded">Top</span>
              <span className="bg-amber-100 text-amber-600 px-1.5 py-0.5 rounded">Rated</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {PRODUCTS.slice(0, 2).map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
        
        {/* Trending Section */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-gray-900 text-lg flex items-center">
              <TrendingUp className="mr-2 text-blue-600" size={18} />
              Best Sellers
            </h3>
            <Link to="/products" className="text-blue-600 text-sm font-medium">See All</Link>
          </div>
          <div className="grid grid-cols-2 gap-4 pb-4">
            {PRODUCTS.slice(2, 4).map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
