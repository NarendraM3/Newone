import { MapPin, Navigation, ShieldCheck, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLocationAccess } from '../contexts/LocationContext';

const benefits = [
  'Show nearby stores and available products',
  'Calculate accurate delivery availability and charges',
  'Auto-fill your delivery address',
  'Provide faster and more reliable deliveries',
  'Display location-based offers and recommendations',
];

export function LocationPermissionPrompt() {
  const { showPermissionPrompt, requestCurrentLocation, dismissPermissionPrompt, isDetecting } = useLocationAccess();

  return (
    <AnimatePresence>
      {showPermissionPrompt && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/45"
            onClick={dismissPermissionPrompt}
          />
          <motion.div
            initial={{ y: 36, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 24, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl sm:mx-4 sm:rounded-3xl"
          >
            <button
              onClick={dismissPermissionPrompt}
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#f8f0df] text-[#6f5a48]"
              aria-label="Close location permission"
            >
              <X size={18} />
            </button>

            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#8B4513] text-white">
              <MapPin size={24} />
            </div>
            <h2 className="pr-10 text-xl font-black text-[#24160c]">Enable Your Location</h2>
            <p className="mt-2 text-sm leading-6 text-[#6f5a48]">
              Allow location access to provide a better shopping experience. We use your location to:
            </p>

            <div className="mt-4 space-y-2.5">
              {benefits.map((item) => (
                <div key={item} className="flex items-start gap-2.5 text-sm text-[#4c3322]">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4A017]" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-2xl bg-[#FFFDF7] p-3 text-xs leading-5 text-[#6f5a48]">
              <ShieldCheck size={15} className="mr-1.5 inline text-[#4CAF50]" />
              Your location is only used to improve delivery and shopping services. We do not share your location with third parties.
            </div>

            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              <button
                onClick={requestCurrentLocation}
                disabled={isDetecting}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#8B4513] px-5 text-sm font-black text-white shadow-lg shadow-[#8B4513]/15 disabled:opacity-60"
              >
                <Navigation size={17} />
                {isDetecting ? 'Detecting Location...' : 'Allow Location Access'}
              </button>
              <button
                onClick={dismissPermissionPrompt}
                className="min-h-12 rounded-full border border-[#8B4513]/15 px-5 text-sm font-black text-[#5c3a22]"
              >
                Not Now
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
