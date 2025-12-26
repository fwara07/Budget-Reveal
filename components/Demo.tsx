"use client";

import React, { useState } from "react";
import Categorize from "./Categorize";
import Summary from "./Summary";
import { DemoModes, Transaction } from "@/types";
import { DEMO_REPORT, DEMO_TRANSACTIONS } from "@/lib/constants/demo";

const Demo: React.FC<{
  demoMode: DemoModes;
  setDemoMode: React.Dispatch<React.SetStateAction<DemoModes>>;
}> = ({ demoMode, setDemoMode }) => {
  const [categorizedDemoTxs, setCategorizedDemoTxs] = useState<Transaction[]>(
    []
  );
  const handleStartDemo = () => {
    setCategorizedDemoTxs([]);
    setDemoMode("categorizing");
  };

  const handleDemoCategorizationComplete = () => {
    setDemoMode("summary");
  };

  const handleResetDemo = () => {
    setDemoMode("idle");
  };
  switch (demoMode) {
    case "idle":
      return (
        <div className="text-center text-slate-800 dark:text-slate-100">
          <button
            onClick={handleStartDemo}
            className="bg-white text-slate-700 font-bold py-3 px-8 rounded-full hover:bg-slate-100 transition-colors border border-slate-300 shadow-sm dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-700"
          >
            Start Interactive Demo
          </button>
        </div>
      );
    case "categorizing":
      return (
        <Categorize
          transactionsToReview={DEMO_TRANSACTIONS}
          onComplete={handleDemoCategorizationComplete}
          setCategorized={setCategorizedDemoTxs}
        />
      );
    case "summary":
      const allDemoTxs = DEMO_TRANSACTIONS.map((tx) => {
        const userChoice = categorizedDemoTxs.find((utx) => utx.id === tx.id);
        return userChoice || tx;
      });
      return (
        <Summary
          customReport={DEMO_REPORT}
          transactions={allDemoTxs}
          onReset={handleResetDemo}
          customAnalysisPeriod="1 month"
          resetButtonText="Reset Demo"
          promptText="Explore the demo again or upload your own files above."
        />
      );
  }
};

export default Demo;
