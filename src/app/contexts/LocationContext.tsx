import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { geocodingService } from '../services/geocodingService';
import { addressService, type Address } from '../services/addressService';
import { shippingService, type DeliveryQuote } from '../services/shippingService';

type LocationStatus = 'idle' | 'detecting' | 'granted' | 'denied' | 'error';

export interface DeliveryLocation {
  latitude?: number;
  longitude?: number;
  addressLine1?: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  label?: string;
  source: 'gps' | 'map' | 'address' | 'manual';
}

interface LocationContextValue {
  selectedLocation: DeliveryLocation | null;
  status: LocationStatus;
  isDetecting: boolean;
  showPermissionPrompt: boolean;
  deliveryQuote: DeliveryQuote | null;
  dismissPermissionPrompt: () => void;
  requestCurrentLocation: () => Promise<DeliveryLocation | null>;
  selectMapLocation: (location: DeliveryLocation) => void;
  selectAddress: (address: Address) => void;
  setManualLocation: (location: DeliveryLocation) => void;
  refreshDeliveryQuote: (subtotal?: number) => Promise<void>;
}

const PROMPT_KEY = 'nd_location_prompt_seen';
const SELECTED_KEY = 'nd_selected_delivery_location';

const LocationContext = createContext<LocationContextValue | null>(null);

function readStoredLocation(): DeliveryLocation | null {
  try {
    const stored = localStorage.getItem(SELECTED_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

function persistLocation(location: DeliveryLocation | null) {
  if (!location) return;
  localStorage.setItem(SELECTED_KEY, JSON.stringify(location));
}

function getPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation unavailable'));
      return;
    }

    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 12000,
      maximumAge: 300000,
    });
  });
}

export function LocationProvider({ children }: { children: React.ReactNode }) {
  const [selectedLocation, setSelectedLocation] = useState<DeliveryLocation | null>(() => readStoredLocation());
  const [status, setStatus] = useState<LocationStatus>('idle');
  const [showPermissionPrompt, setShowPermissionPrompt] = useState(false);
  const [deliveryQuote, setDeliveryQuote] = useState<DeliveryQuote | null>(null);

  useEffect(() => {
    const hasSeenPrompt = localStorage.getItem(PROMPT_KEY) === 'true';
    if (!hasSeenPrompt && navigator.geolocation) {
      const timer = window.setTimeout(() => setShowPermissionPrompt(true), 600);
      return () => window.clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    persistLocation(selectedLocation);
  }, [selectedLocation]);

  async function refreshDeliveryQuote(subtotal = 0) {
    if (!selectedLocation?.pincode) {
      setDeliveryQuote(null);
      return;
    }

    try {
      const [availability, charge] = await Promise.all([
        shippingService.checkPincode(selectedLocation.pincode),
        shippingService.calculateShipping(selectedLocation.pincode, subtotal),
      ]);
      setDeliveryQuote({
        ...charge.data,
        pincode: selectedLocation.pincode,
        serviceable: availability.data.serviceable,
        availabilityMessage: availability.data.serviceable
          ? 'Great! Delivery is available in your area.'
          : 'Sorry, delivery is currently unavailable in your selected location.',
      });
    } catch {
      setDeliveryQuote(null);
    }
  }

  async function requestCurrentLocation() {
    localStorage.setItem(PROMPT_KEY, 'true');
    setShowPermissionPrompt(false);
    setStatus('detecting');
    toast.loading('Detecting your location...', { id: 'location-detect' });

    try {
      const position = await getPosition();
      const { latitude, longitude } = position.coords;
      const res = await geocodingService.reverseGeocode(latitude, longitude);
      const data = res.data;
      const location: DeliveryLocation = {
        latitude,
        longitude,
        addressLine1: data.addressLine1,
        addressLine2: data.addressLine2,
        city: data.city,
        state: data.state,
        pincode: data.pincode,
        source: 'gps',
      };

      setSelectedLocation(location);
      setStatus('granted');
      toast.success('Location detected successfully.', { id: 'location-detect' });
      toast.success('Location access enabled.');
      return location;
    } catch (error: any) {
      const denied = error?.code === 1;
      setStatus(denied ? 'denied' : 'error');
      toast.error(
        denied
          ? 'Location access was denied. You can still enter your address manually.'
          : 'Unable to detect your location. Please try again or select your location manually.',
        { id: 'location-detect' }
      );
      return null;
    }
  }

  function dismissPermissionPrompt() {
    localStorage.setItem(PROMPT_KEY, 'true');
    setShowPermissionPrompt(false);
    setStatus('denied');
    toast.message('Location access was denied. You can still enter your address manually.');
  }

  function selectMapLocation(location: DeliveryLocation) {
    const next = { ...location, source: 'map' as const };
    setSelectedLocation(next);
    toast.success(`Location set to: ${location.city || 'selected area'}`);
  }

  function selectAddress(address: Address) {
    const next: DeliveryLocation = {
      latitude: address.latitude || address.location?.coordinates?.[1],
      longitude: address.longitude || address.location?.coordinates?.[0],
      addressLine1: address.addressLine1,
      addressLine2: address.addressLine2,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      label: address.label,
      source: 'address',
    };
    setSelectedLocation(next);
    toast.success(`Delivery address set to: ${address.label}`);
  }

  function setManualLocation(location: DeliveryLocation) {
    setSelectedLocation({ ...location, source: 'manual' });
  }

  const value = useMemo<LocationContextValue>(() => ({
    selectedLocation,
    status,
    isDetecting: status === 'detecting',
    showPermissionPrompt,
    deliveryQuote,
    dismissPermissionPrompt,
    requestCurrentLocation,
    selectMapLocation,
    selectAddress,
    setManualLocation,
    refreshDeliveryQuote,
  }), [selectedLocation, status, showPermissionPrompt, deliveryQuote]);

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}

export function useLocationAccess() {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocationAccess must be used inside LocationProvider');
  }
  return context;
}
