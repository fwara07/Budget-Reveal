"use client";

import { AnalysisReport, ExtractionValue, Transaction } from "@/types";
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  CATEGORIZED_TRANSACTIONS_KEY,
  EXTRACTIONS_KEY,
  PERIOD_KEY,
  REPORT_KEY,
} from "../constants/ui";

// create the extraction context
const ExtractionContext = createContext<ExtractionValue | null>(null);

/**
 * get the extractions from local storage otherwise return empty list
 * @returns the extractions if we were able to get it from
 * localstorage otherwise an empty list
 */
const getExtractionsFromStorage = (): Transaction[] => {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem(EXTRACTIONS_KEY);
  if (stored) {
    try {
      const parsed = JSON.parse(stored) as Transaction[];
      return parsed;
    } catch {
      return [];
    }
  }
  return [];
};

/**
 * get the report from local storage otherwise return empty object
 * @returns the report if we were able to get it from
 * localstorage otherwise an empty object
 */
const getReportFromStorage = (): AnalysisReport => {
  if (typeof window === "undefined") return {} as AnalysisReport;
  const stored = localStorage.getItem(REPORT_KEY);
  if (stored) {
    try {
      const parsed = JSON.parse(stored) as AnalysisReport;
      return parsed;
    } catch {
      return {} as AnalysisReport;
    }
  }
  return {} as AnalysisReport;
};

/**
 * get the analysis period from local storage otherwise return empty string
 * @returns the analysis period if we were bale to get it from
 * localstorage otherwise an empty string
 */
const getAnalysisPeriodFromStorage = (): string => {
  if (typeof window === "undefined") return "";
  const stored = localStorage.getItem(PERIOD_KEY);
  if (stored) {
    return stored;
  }
  return "";
};

/**
 * Extraction context provider component
 * @param param0 children components that will have access to extraction context
 * @returns extraction context provider
 */
export const ExtractionProvider = ({ children }: { children: ReactNode }) => {
  const [extractions, setExtractions] = useState<Transaction[]>([]);
  const [analysisPeriod, setAnalysisPeriod] = useState<string>("");
  const [report, setReport] = useState<AnalysisReport>({} as AnalysisReport);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    // make sure this does not run on server
    if (typeof window === "undefined") return;

    // populate from local storage after hydration
    // only client side
    try {
      const extractionsFromStorage =
        window.localStorage.getItem(EXTRACTIONS_KEY);
      if (extractionsFromStorage) {
        setExtractions(JSON.parse(extractionsFromStorage) as Transaction[]);
      }

      const reportFromStorage = window.localStorage.getItem(REPORT_KEY);
      if (reportFromStorage) {
        setReport(JSON.parse(reportFromStorage) as AnalysisReport);
      }

      const periodFromStorage = window.localStorage.getItem(PERIOD_KEY);
      if (periodFromStorage) {
        setAnalysisPeriod(periodFromStorage);
      }
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // whenever extractions change, update local storage
  useEffect(() => {
    try {
      localStorage.setItem(EXTRACTIONS_KEY, JSON.stringify(extractions));
    } catch {
      // Handle error if needed
    }
  }, [extractions]);

  useEffect(() => {
    try {
      localStorage.setItem(REPORT_KEY, JSON.stringify(report));
    } catch {
      // Handle error if needed
    }
  }, [report]);

  // whenever analysis period changes, update local storage
  useEffect(() => {
    try {
      localStorage.setItem(PERIOD_KEY, analysisPeriod);
    } catch {
      // Handle error if needed
    }
  }, [analysisPeriod]);

  return (
    <ExtractionContext.Provider
      value={{
        extractions,
        setExtractions,
        analysisPeriod,
        setAnalysisPeriod,
        report,
        setReport,
        isHydrated,
      }}
    >
      {children}
    </ExtractionContext.Provider>
  );
};

/**
 * Hook to use the extraction context
 * @returns extraction context validated
 */
export const useExtraction = () => {
  const context = useContext(ExtractionContext);
  if (!context) {
    throw new Error("useExtraction must be used within an ExtractionProvider");
  }
  return context;
};
