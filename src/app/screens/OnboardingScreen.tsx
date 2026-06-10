import { useState } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { ChevronRight } from "lucide-react";

const onboardingData = [
  {
    title: "Premium Dry Fruits",
    description: "Explore our curated collection of premium quality dry fruits sourced from the finest farms worldwide.",
    image: "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&w=1080&q=80"
  },
  {
    title: "Fresh & Fast Delivery",
    description: "Get fresh, hygienically packed dry fruits delivered right to your doorstep with care.",
    image: "https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?auto=format&fit=crop&w=1080&q=80"
  },
  {
    title: "100% Quality Assured",
    description: "Every pack is quality-checked and sealed for freshness. Experience the finest dry fruits, every time.",
    image: "https://images.unsplash.com/photo-1563412885-139e4045eb22?auto=format&fit=crop&w=1080&q=80"
  }
];

export default function OnboardingScreen() {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();

  const nextStep = () => {
    if (step < onboardingData.length - 1) setStep(step + 1);
    else navigate("/auth/login");
  };

  return (
    <div className="flex-1 flex flex-col bg-white h-full relative">
      <div className="absolute top-12 right-6 z-10">
        <button 
          onClick={() => navigate("/auth/login")}
          className="text-gray-500 font-medium text-sm hover:text-gray-800"
        >
          Skip
        </button>
      </div>

      <div className="flex-1 flex flex-col justify-end relative pb-10">
        <div className="absolute inset-0 h-[60%] rounded-b-[40px] overflow-hidden bg-gray-100">
          <AnimatePresence mode="wait">
            <motion.img
              key={step}
              src={onboardingData[step].image}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="w-full h-full object-cover"
              alt="Onboarding"
            />
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
        </div>

        <div className="bg-white rounded-t-[40px] pt-10 px-8 pb-8 relative z-10 -mt-10 flex flex-col items-center text-center shadow-[0_-10px_40px_rgba(0,0,0,0.1)]">
          <div className="flex space-x-2 mb-8">
            {onboardingData.map((_, i) => (
              <div 
                key={i} 
                className={`h-2 rounded-full transition-all duration-300 ${i === step ? "w-8 bg-blue-600" : "w-2 bg-gray-200"}`}
              />
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="h-32 flex flex-col items-center"
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-3">{onboardingData[step].title}</h2>
              <p className="text-gray-500 leading-relaxed text-sm">{onboardingData[step].description}</p>
            </motion.div>
          </AnimatePresence>

          <button
            onClick={nextStep}
            className="w-full mt-8 bg-blue-600 text-white rounded-2xl py-4 font-semibold text-lg flex items-center justify-center space-x-2 shadow-lg shadow-blue-600/30 active:scale-[0.98] transition-transform"
          >
            <span>{step === onboardingData.length - 1 ? "Get Started" : "Continue"}</span>
            {step < onboardingData.length - 1 && <ChevronRight size={20} />}
          </button>
        </div>
      </div>
    </div>
  );
}
