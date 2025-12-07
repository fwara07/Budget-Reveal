"use client";

import { StatusState, StatusValue } from "@/types";
import { createContext, ReactNode, useContext, useState } from "react";

// create the status context
const StatusContext = createContext<StatusValue | null>(null);

// default status state
const defaultState: StatusState = { kind: "idle" };

/**
 * Status context provider component
 * @param param0 children component that will have access to status context
 * @returns status context provider
 */
export const StatusProvider = ({ children }: { children: ReactNode }) => {
  const [status, setStatus] = useState<StatusState>(defaultState);

  const resetStatus = () => setStatus(defaultState);

  return (
    <StatusContext.Provider value={{ status, setStatus, resetStatus }}>
      {children}
    </StatusContext.Provider>
  );
};

/**
 * Hook to use the status context
 * @returns error context validated
 */
export const useStatus = () => {
  const context = useContext(StatusContext);
  if (!context) {
    throw new Error("useStatus must be within an ErrorProvider");
  }
  return context;
};
