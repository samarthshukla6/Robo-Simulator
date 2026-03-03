"use client";

import { createContext, useContext, type ReactNode } from "react";

type SidebarContextValue = {
  expandSidebar: () => void;
};

const SidebarContext = createContext<SidebarContextValue | null>(null);

export function useSidebar() {
  const ctx = useContext(SidebarContext);
  return ctx;
}

export function SidebarProvider({
  children,
  expandSidebar,
}: {
  children: ReactNode;
  expandSidebar: () => void;
}) {
  return (
    <SidebarContext.Provider value={{ expandSidebar }}>
      {children}
    </SidebarContext.Provider>
  );
}
