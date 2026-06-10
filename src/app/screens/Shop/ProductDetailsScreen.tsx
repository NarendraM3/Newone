import { useState } from "react";
import { useParams, useNavigate } from "react-router";
import { ArrowLeft, Heart, Share2, Star, ShoppingBag, Truck, ShieldCheck, ChevronRight } from "lucide-react";
import { Button } from "../../components/Button";

const PRODUCT = {
  id: "1",
  name: "Premium California Almonds",
  price: 699,
  originalPrice: 899,
  rating: 4.8,
  reviews: 1842,
  description: "Crisp, naturally sweet California almonds hand-selected for daily nutrition, gifting, and premium snacking. Rich in vitamin E, magnesium, and healthy fats.",
  images: [
    "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1600181958266-5820923c72a5?auto=format&fit=crop&w=900&q=80"
  ],
  weights: ["250g", "500g", "1kg", "2kg"],
  benefits: ["bg-amber-100", "bg-green-100", "bg-yellow-100"]
};

export default function ProductDetailsScreen() {
  const navigate = useNavigate();
  const [activeImage, setActiveImage] = useState(0);
  const [selectedWeight, setSelectedWeight] = useState(PRODUCT.weights[1]);
  const [selectedBenefit, setSelectedBenefit] = useState(PRODUCT.benefits[0]);

  return (
    <div className="flex flex-col bg-white h-full relative">
      {/* Header */}
      <div className="absolute top-0 w-full p-5 flex justify-between items-center z-10 pt-12">
        <button onClick={() => navigate(-1)} className="w-10 h-10 bg-white/80 backdrop-blur-md rounded-full flex items-center justify-center text-gray-900 shadow-sm">
          <ArrowLeft size={20} />
        </button>
        <div className="flex space-x-3">
          <button className="w-10 h-10 bg-white/80 backdrop-blur-md rounded-full flex items-center justify-center text-gray-900 shadow-sm">
            <Share2 size={20} />
          </button>
          <button className="w-10 h-10 bg-white/80 backdrop-blur-md rounded-full flex items-center justify-center text-gray-900 shadow-sm">
            <Heart size={20} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto pb-28 no-scrollbar">
        {/* Image Gallery */}
        <div className="bg-gray-100 h-96 relative">
          <img src={PRODUCT.images[activeImage]} alt={PRODUCT.name} className="w-full h-full object-cover mix-blend-multiply pt-10" />
          <div className="absolute bottom-4 w-full flex justify-center space-x-2">
            {PRODUCT.images.map((_, i) => (
              <button 
                key={i} 
                onClick={() => setActiveImage(i)}
                className={`w-2 h-2 rounded-full transition-all ${activeImage === i ? "w-6 bg-amber-600" : "bg-gray-300"}`} 
              />
            ))}
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-center space-x-2 mb-2">
            <div className="flex items-center text-amber-500 bg-amber-50 px-2 py-1 rounded-md text-xs font-bold">
              <Star size={12} className="fill-amber-500 mr-1" />
              {PRODUCT.rating}
            </div>
            <span className="text-gray-400 text-xs">({PRODUCT.reviews} Reviews)</span>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-2">{PRODUCT.name}</h1>
          <div className="flex items-end space-x-3 mb-6">
            <span className="text-3xl font-bold text-gray-900">${PRODUCT.price}</span>
            {PRODUCT.originalPrice && (
              <span className="text-lg text-gray-400 line-through mb-1">${PRODUCT.originalPrice}</span>
            )}
          </div>

          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 mb-3">Benefits</h3>
            <div className="flex flex-wrap gap-2">
              {["Heart Health", "Brain Boost", "Skin Glow"].map((benefit, i) => (
                <span key={i} className={`px-4 py-2 rounded-xl text-sm font-semibold ${PRODUCT.benefits[i]} text-gray-800`}>
                  {benefit}
                </span>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 mb-3">Weight</h3>
            <div className="flex flex-wrap gap-3">
              {PRODUCT.weights.map((weight, i) => (
                <button 
                  key={i} 
                  onClick={() => setSelectedWeight(weight)}
                  className={`px-4 py-2 rounded-xl border text-sm font-semibold transition-all ${selectedWeight === weight ? "bg-amber-600 border-amber-600 text-white" : "border-gray-200 text-gray-700 hover:border-gray-300"}`}
                >
                  {weight}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
            <p className="text-gray-500 text-sm leading-relaxed">{PRODUCT.description}</p>
          </div>

          <div className="bg-gray-50 rounded-2xl p-4 space-y-3 mb-6">
            <div className="flex items-center text-sm font-medium text-gray-700">
              <Truck size={18} className="text-amber-600 mr-3" /> Free Delivery Across India
            </div>
            <div className="flex items-center text-sm font-medium text-gray-700">
              <ShieldCheck size={18} className="text-amber-600 mr-3" /> 100% Freshness Guaranteed
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="absolute bottom-0 w-full bg-white border-t border-gray-100 p-5 pb-safe grid grid-cols-2 gap-4">
        <Button variant="outline" className="flex items-center justify-center space-x-2" onClick={() => navigate("/cart")}>
          <ShoppingBag size={20} />
          <span>Add to Cart</span>
        </Button>
        <Button onClick={() => navigate("/checkout")}>
          Buy Now
        </Button>
      </div>
    </div>
  );
}
