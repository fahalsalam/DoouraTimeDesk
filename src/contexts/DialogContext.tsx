import React, { createContext, useContext, useState, ReactNode } from 'react';

interface DialogContextType {
  isAnyDialogOpen: boolean;
  setAnyDialogOpen: (open: boolean) => void;
}

const DialogContext = createContext<DialogContextType | undefined>(undefined);

export const useDialogContext = () => {
  const context = useContext(DialogContext);
  if (!context) {
    throw new Error('useDialogContext must be used within a DialogProvider');
  }
  return context;
};

interface DialogProviderProps {
  children: ReactNode;
}

export const DialogProvider: React.FC<DialogProviderProps> = ({ children }) => {
  const [isAnyDialogOpen, setIsAnyDialogOpen] = useState(false);

  const setAnyDialogOpen = (open: boolean) => {
    setIsAnyDialogOpen(open);
  };

  return (
    <DialogContext.Provider value={{ isAnyDialogOpen, setAnyDialogOpen }}>
      {children}
    </DialogContext.Provider>
  );
};
