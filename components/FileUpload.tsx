"use client";

import React, { useEffect, useRef, useState } from "react";
import { UploadIcon } from "./MyIcons";
import {
  ACCEPTABLE_STATEMENT_FILES,
  CATEGORIZE_ROUTE,
  COULD_NOT_EXTRCT_TRANSACTION_ERROR,
  EXTRACTING_TRANSACTIONS_MESSAGE,
  NO_TRANSACTIONS_EXTRACTED_ERROR,
  SUCCESSFUL_EXTRACTION_MESSAGE,
  SUMMARY_ROUTE,
} from "@/lib/constants/ui";
import { AnalysisReport, Transaction } from "@/types";
import { extractTransactions } from "@/lib/ai/gemini";
import { useExtraction } from "@/lib/context/ExtractionContext";
import { useRouter } from "next/navigation";
import { useStatus } from "@/lib/context/StatusContext";
import NoticedCategories from "./NoticedCategorize";

// TODO: Make extract transactions a server side function

const FileUpload: React.FC = () => {
  const [isDragging, setIsDragging] = useState(false);
  const { setExtractions, setAnalysisPeriod, extractions, setReport } =
    useExtraction();
  const [uploading, setUploading] = useState(false);
  const { setStatus } = useStatus();
  const router = useRouter();

  // ref for the input element
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // ──────────────────────────────────────────
  // Drag & drop event handlers
  // ──────────────────────────────────────────

  /**
   * users drops the file within drag box
   * @param event the drag event
   */
  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    // previout default and propagation
    preventDefaultDragEventBehaviour(event);
    // make sure can't drag anymore
    setIsDragging(false);

    // FileList of files
    const files = event.dataTransfer.files;
    validateAndSubmitFile(files);
  };

  /**
   * file is being dragged continously over the drop box (over few hundred milliseconds)
   * @param event the drag event
   */
  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    // previout default and propagation
    preventDefaultDragEventBehaviour(event);
    // don't set state here since it is being ran continously
  };

  /**
   * file is FIRST being dragged over drop box (ONCE)
   * @param event the drag event
   */
  const handleDragEnter = (event: React.DragEvent<HTMLDivElement>) => {
    // previout default and propagation
    preventDefaultDragEventBehaviour(event);
    // since it is just the first time around
    // set the state isDragging to true
    setIsDragging(true);
  };

  /**
   * user does not want to drop file so they leave the drop box
   * @param event the drag event
   */
  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    // previout default and propagation
    preventDefaultDragEventBehaviour(event);
    // since it is just the last time they will drag
    // and not continous
    // set the state isDragging to false
    setIsDragging(false);
  };

  // ──────────────────────────────────────────
  // Event handler functions
  // ──────────────────────────────────────────

  /**
   * function to trigger a click in the file input element
   * @returns the input clicked
   */
  const handleDivClick = () => fileInputRef.current?.click();

  /**
   * get the files and validate and submit
   * @param event the change event for the input element
   */
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    validateAndSubmitFile(files);
  };

  // ──────────────────────────────────────────
  // Helper functions
  // ──────────────────────────────────────────

  /**
   * For a given event, prevent default and stop propagation
   * @param event the event to stop default behaviour for
   */
  const preventDefaultDragEventBehaviour = (
    event: React.DragEvent<HTMLDivElement>
  ) => {
    // don't do default browser events
    event.preventDefault();
    // prevent event from reaching other elements in the dom tree
    event.stopPropagation();
  };

  /**
   * make sure the passed files exists and has at least 1 file then
   * upload
   * @param files Filelist iterable of files
   */
  const validateAndSubmitFile = (files: FileList | null) => {
    // files could be null
    if (files && files.length > 0) {
      // convert the file list to array
      // upload
      handelFileUploads(Array.from(files));
    }
  };

  // ──────────────────────────────────────────
  // Upload File
  // ──────────────────────────────────────────

  /**
   * take in files and extract transactions then
   * set the extraction context and navigate to categorize page
   * @param files files we want to upload
   */
  const handelFileUploads = async (files: File[]) => {
    try {
      setUploading(true);
      setStatus({
        kind: "loading",
        message: EXTRACTING_TRANSACTIONS_MESSAGE,
      });
      console.log("Starting transaction extraction...");

      const formData = new FormData();
      files.forEach((file) => {
        formData.append("files", file);
      });
      // get the extractions from the next server api route
      // pass in the form data
      const response = await fetch("/api/extract", {
        method: "POST",
        body: formData,
      });
      // if there was an error
      // use the error message as the message or the default one
      if (!response.ok) {
        const errorData = await response.json();
        setStatus({
          kind: "error",
          message: errorData.error ?? COULD_NOT_EXTRCT_TRANSACTION_ERROR,
        });
        return;
      }

      setExtractions([]); // clear previous extractions
      setAnalysisPeriod(""); // clear previous analysis period
      setReport({} as AnalysisReport); // clear previous report

      // get the extracted transactions from the response
      const transactions = (await response.json()) as Transaction[];
      const allExtracted: Transaction[] = transactions ?? [];

      console.log("Extracted transactions:", allExtracted);
      // we could not extract any transactions
      if (allExtracted.length == 0) {
        // display error to user
        setStatus({ kind: "error", message: NO_TRANSACTIONS_EXTRACTED_ERROR });
        return;
      }

      let numberOfTransactionsWithRegularityType = false;

      setExtractions((prevTransactions) => {
        console.log("PREV TRANSACTIONS:", prevTransactions);
        // helper to create a de-duplication key
        // format: date-merchant-amount
        // e.g., 2023-10-01-Starbucks-4.50
        const makeKey = (t: Transaction) =>
          `${t.date}-${t.merchant}-${t.amount.toFixed(2)}`;

        const combined = [...allExtracted, ...prevTransactions];
        const map = new Map<string, Transaction>();

        for (const transaction of combined) {
          const key = makeKey(transaction);
          const existing = map.get(key);
          // if the transaction is not in out map yet
          if (!existing) {
            // add it
            map.set(key, transaction);
          } else {
            // if it is already there, we have a duplicate
            // override if the existing one does not have regularityType
            // but the current transaction with the same key has regularityType
            if (!existing?.regularityType && transaction?.regularityType) {
              map.set(key, transaction);
            }
          }
        }

        const merged = Array.from(map.values());

        // count how many transactions have regularityType
        numberOfTransactionsWithRegularityType =
          merged.filter((t) => t.regularityType !== undefined).length ==
          merged.length;

        console.log("MERGED TRANSACTIONS:", merged);

        // if we have dates, compute the number of months in the combined range
        if (merged.length > 0) {
          const validDates = merged
            .map((transaction) => new Date(transaction.date))
            // filter out invalid dates
            // what does getTime do: it returns the number of milliseconds since 1970-01-01 based on the date
            // if getTime returns NaN, then the date is invalid
            .filter((d) => !isNaN(d.getTime()));
          // make sure we have at least one valid date
          if (validDates.length > 0) {
            // get the min and max date
            const minDate = new Date(
              Math.min(...validDates.map((d) => d.getTime()))
            );
            const maxDate = new Date(
              Math.max(...validDates.map((d) => d.getTime()))
            );
            // calculate the month difference
            const monthDiff =
              (maxDate.getFullYear() - minDate.getFullYear()) * 12 +
              (maxDate.getMonth() - minDate.getMonth()) +
              1;
            // set the analysis period
            setAnalysisPeriod(`${monthDiff} month${monthDiff > 1 ? "s" : ""}`);
          }
        }

        return merged;
      });

      setStatus({
        kind: "success",
        message: SUCCESSFUL_EXTRACTION_MESSAGE,
      });

      // navigate to the categorize page
      router.push(CATEGORIZE_ROUTE);
      setUploading(false);
    } catch (error) {
      setStatus({
        kind: "error",
        message: COULD_NOT_EXTRCT_TRANSACTION_ERROR,
      });
      // something went wrong
      console.error(error);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto text-center p-4 text-slate-800 dark:text-slate-100">
      {extractions.some((transaction) => transaction.regularityType == null) &&
        uploading && <NoticedCategories />}
      <h1 className="text-4xl md:text-5xl font-bold text-slate-800 dark:text-slate-100 mb-2">
        Understand Your Spending.
      </h1>
      <h2 className="text-xl md:text-2xl text-emerald-600 dark:text-emerald-400 mb-8">
        Let AI find where you can save money.
      </h2>
      <div
        className={`relative w-full h-64 border-2 border-dashed rounded-xl flex flex-col justify-center 
            items-center cursor-pointer transition-colors duration-300 ${
              isDragging
                ? "border-emerald-500 bg-emerald-50 dark:border-emerald-400 dark:bg-emerald-900/30"
                : "border-slate-300 bg-white hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-emerald-400"
            }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onClick={handleDivClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          id="file-upload-input"
          className="hidden"
          onChange={handleFileChange}
          accept={ACCEPTABLE_STATEMENT_FILES}
          multiple
        />
        <UploadIcon className="w-16 h-16 text-slate-400 dark:text-slate-500 mb-4" />
        <p className="text-slate-600 dark:text-slate-200 font-semibold">
          Drag & drop your bank statement(s) here
        </p>
        <p className="text-slate-500 dark:text-slate-300">or click to browse</p>
        <p className="text-xs text-slate-400 dark:text-slate-400 mt-4">
          (Supports PDF, PNG, JPG, CSV, TXT)
        </p>
      </div>
      <div className="mt-6 text-sm text-slate-500 dark:text-slate-300">
        <p>
          🔒 Your data is processed securely and is never stored on our servers.
        </p>
      </div>
    </div>
  );
};

export default FileUpload;
