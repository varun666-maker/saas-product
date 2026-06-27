import React, { createContext, useContext, useState } from 'react';

const DrawerContext = createContext({ open: false, openDrawer: () => {}, closeDrawer: () => {} });

export function DrawerProvider({ children }) {
  const [open, setOpen] = useState(false);
  return (
    <DrawerContext.Provider value={{ open, openDrawer: () => setOpen(true), closeDrawer: () => setOpen(false) }}>
      {children}
    </DrawerContext.Provider>
  );
}

export function useDrawer() {
  return useContext(DrawerContext);
}
