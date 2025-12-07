import { CheckIcon, FireIcon, PizzaIcon } from "@/components/MyIcons";

export const ACCEPTABLE_STATEMENT_FILES = "image/*,.pdf,.csv,text/plain";

// error messages
export const NO_TRANSACTIONS_EXTRACTED_ERROR =
  "No transactions found in the provided statement(s). Please try a different file.";
export const COULD_NOT_EXTRCT_TRANSACTION_ERROR =
  "Could not extract transaction. Please try again.";
export const COULD_NOT_GENERATE_REPORT_ERROR =
  "Could not generate report. Please try again.";
export const MISSING_TRANSACTIONS_OR_MONTH_ERROR =
  "Missing transactions or month.";
export const NO_REPORT_ERROR =
  "No report found! Please generate a report first.";

// user message
export const EXTRACTING_TRANSACTIONS_MESSAGE =
  "Extracting transactions… thanks for waiting while we handle a large volume of users.";
export const SUCCESSFUL_EXTRACTION_MESSAGE =
  "Transactions extracted successfully!";
export const SUCCESSFULL_REPORT_MESSAGE = "Successfully generated your report!";
export const GENERATE_REPORT_MESSAGE =
  "Generating your personalized savings plan... Our AI is crunching the numbers, this can take a couple minutes.";

// routes
export const DASHBOARD_ROUTE = "/dashboard";
export const LOGIN_ROUTE = "/login";
export const HOME_ROUTE = "/";
export const SUMMARY_ROUTE = "/summary";
export const CATEGORIZE_ROUTE = "/categorize";

// local storage keys
export const EXTRACTIONS_KEY = "dc_extractions_v1";
export const PERIOD_KEY = "dc_analysis_period_v1";
export const CATEGORIZED_TRANSACTIONS_KEY = "dc_categorized_transactions_v1";
export const REPORT_KEY = "dc_analysis_report_v1";

// status kinds
export const IDLE = "idle";
export const ERROR = "error";
export const LOADING = "loading";
export const SUCCESS = "success";

// categorizing
export const SWIPE_THRESHOLD = 100;
export const TAP_THRESHOLD = 10;

//sumary
export const PIE_COLORS = ["#34d399", "#f59e0b", "#ef4444"]; // emerald, amber, red

// display data types for each category type
export const typeDisplayMap = {
  keep: {
    text: "Keep",
    icon: CheckIcon,
    color: "text-emerald-500",
    bg: "bg-emerald-50",
  },
  treat: {
    text: "Treat",
    icon: PizzaIcon,
    color: "text-amber-500",
    bg: "bg-amber-50",
  },
  cut: {
    text: "Reduce / Eliminate",
    icon: FireIcon,
    color: "text-red-500",
    bg: "bg-red-50",
  },
};
