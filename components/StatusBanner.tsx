"use client";

import { useEffect } from "react";
import { useStatus } from "@/lib/context/StatusContext";

export const StatusBanner: React.FC = () => {
  const { status, resetStatus } = useStatus();

  const isIdle = status.kind === "idle";
  const isLoading = status.kind === "loading";
  const isSuccess = status.kind === "success";
  const isError = status.kind === "error";

  // ALWAYS call hooks — never inside condition
  useEffect(() => {
    if (!isSuccess) return;

    const id = setTimeout(() => {
      resetStatus();
    }, 3000);

    return () => clearTimeout(id);
  }, [isSuccess, resetStatus]);

  // Only now is it safe to conditionally render
  if (isIdle) return null;

  const cardBaseClasses =
    "max-w-sm w-full px-4 py-3 text-sm rounded-md shadow-lg border bg-white";

  const statusKindClasses = isError
    ? "bg-red-100 text-red-800 border-red-200"
    : isSuccess
    ? "bg-blue-100 text-blue-800 border-blue-200"
    : isLoading
    ? "bg-emerald-100 text-emerald-800 border-emerald-200"
    : "";

  // LOADING: full-screen overlay
  if (isLoading) {
    return (
      <>
        <div className="fixed inset-0 z-40 bg-black/30 pointer-events-auto" />
        <div className="fixed inset-0 z-50 min-h-42 flex items-center justify-center md:items-start md:justify-end md:p-4">
          <div
            className={`${cardBaseClasses} ${statusKindClasses} flex items-center gap-2`}
          >
            <span className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full" />
            <span>{status.message}</span>
          </div>
        </div>
      </>
    );
  }

  // ERROR / SUCCESS
  return (
    <div
      className={`
        fixed top-4 right-4 z-50
        ${cardBaseClasses} ${statusKindClasses}
        flex items-center justify-between gap-2
      `}
    >
      <span>{status.message}</span>
      {!isLoading && (
        <button className="font-semibold" onClick={resetStatus}>
          ×
        </button>
      )}
    </div>
  );
};

export default StatusBanner;
