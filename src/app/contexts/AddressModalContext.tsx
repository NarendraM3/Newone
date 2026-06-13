import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';

interface AddressModalContextType {
  isOpen: boolean;
  openAddressModal: () => void;
  closeAddressModal: () => void;
}

const AddressModalContext = createContext<AddressModalContextType | undefined>(undefined);

export function AddressModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  const openAddressModal = useCallback(() => setIsOpen(true), []);
  const closeAddressModal = useCallback(() => setIsOpen(false), []);

  return (
    <AddressModalContext.Provider value={{ isOpen, openAddressModal, closeAddressModal }}>
      {children}
    </AddressModalContext.Provider>
  );
}

export function useAddressModal() {
  const ctx = useContext(AddressModalContext);
  if (!ctx) throw new Error('useAddressModal must be used within AddressModalProvider');
  return ctx;
}
