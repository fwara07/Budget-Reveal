"use client";

import {
  HOME_ROUTE,
  NO_REPORT_ERROR,
  PIE_COLORS,
  typeDisplayMap,
} from "@/lib/constants/ui";
import { useExtraction } from "@/lib/context/ExtractionContext";
import { useStatus } from "@/lib/context/StatusContext";
import {
  AnalysisReport,
  Budget,
  CategoryData,
  DetailedViewType,
  FilterType,
  RegularityType,
  SavingMode,
  Transaction,
} from "@/types";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowTrendingUpIcon,
  CheckIcon,
  FireIcon,
  InfoIcon,
  PencilIcon,
  PizzaIcon,
  SparklesIcon,
  TrashIcon,
} from "./MyIcons";
import { useRouter } from "next/navigation";
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { FilterButton } from "./FilterButtton";

const Summary: React.FC<{
  customReport?: AnalysisReport;
  customAnalysisPeriod?: string;
  transactions?: Transaction[];
  promptText?: string;
  resetButtonText?: string;
  onReset?: () => void;
}> = ({
  promptText,
  resetButtonText,
  onReset,
  transactions,
  customReport,
  customAnalysisPeriod,
}) => {
  const [budgets, setBudgets] = useState<Budget>({});
  const [savingsMode, setSavingsMode] = useState<SavingMode>("normal");
  const [previewTotalBudget, setPreviewTotalBudget] = useState<number | null>(
    null
  );
  const [isDetailedCategoriesExpanded, setIsDetailedCategoriesExpanded] =
    useState<boolean>(false);
  const [deletedCategories, setDeletedCategories] = useState<string[]>([]);
  const [filterType, setFilterType] = useState<FilterType>("all");
  const [editingBudget, setEditingBudget] = useState<{
    category: string;
    value: number;
  } | null>(null);
  const [detailedView, setDetailedView] =
    useState<DetailedViewType>("transaction");
  const [expandedExplanation, setExpandedExplanation] = useState<string | null>(
    null
  );

  const { report, analysisPeriod, extractions } = useExtraction();
  const { setStatus } = useStatus();

  // ref to the report div
  const reportRef = useRef<HTMLDivElement>(null);

  const router = useRouter();

  const validatedTransactions = transactions || extractions;
  const validatedAnalysisPeriod = customAnalysisPeriod || analysisPeriod;
  const validatedReport = customReport || report;

  // check if if report is valid
  const isReportValid =
    !!validatedReport &&
    !!validatedReport.proposedBudget &&
    validatedReport.proposedBudget.length > 0 &&
    !!validatedReport.spendingBreakdown &&
    !!validatedReport.potentialSavings;

  /**
   * start editing budget for a category but don't update it right away
   * @param category the category we want to edit the budget for
   * @param value the new budget amount for the category
   */
  const handleBudgetInputChange = (category: string, value: number) => {
    // we can only edit one budget at a time
    // so this current budget is the one we are updating
    setEditingBudget({ category, value });
    // we dont update the budgets right away
    // we just use the current budget to calculate the preview total budget
    const newTotal = Object.entries(budgets).reduce(
      (total, [category, { value: originalValue }]) => {
        // don't add anything keep the total the same for deleted categories
        // total will be the total for the next iteration
        // so returning total means that the next iteration will have the same total
        // essentially skipping this category
        if (deletedCategories.includes(category)) return total;
        // if this is the category being edited, use the new value
        const valueToAdd =
          category === editingBudget?.category ? value : originalValue;
        return total + valueToAdd;
      },
      0 //intial value of 0
    );
    // update the preview total budget with the new total
    setPreviewTotalBudget(newTotal);
  };

  /**
   * Actually update the budgets and not just the preview
   * @param catgegory category we want to update the budget for
   */
  const handleSetBudget = (catgegory: string) => {
    // make sure we are editing a budget and the budget category that
    // we are editing matches the category being set
    if (editingBudget && editingBudget.category == catgegory) {
      // create a new copy of the budget
      const newBudgets = { ...budgets };
      // for the category we are edition set the value to the editing budget value
      newBudgets[catgegory].value = editingBudget.value;
      // update the budgets state with the new budgets
      setBudgets(newBudgets);
      // we are no longer editing a budget
      setEditingBudget(null);
      // no preview now since we have set the budget
      setPreviewTotalBudget(null);
    }
  };

  /**
   * Handle deleting a category from the budget
   * @param category category we want to delete
   */
  const handleDeleteCategory = (category: string) =>
    setDeletedCategories((prevDeletedCategories) => [
      ...prevDeletedCategories,
      category,
    ]);

  /**
   * Restore a deleted category back to the budget
   * @param category category from the deleted categories that we want to restore
   */
  const restoreDeletedCategories = (category: string) =>
    setDeletedCategories((prevDeletedCategories) =>
      prevDeletedCategories.filter((cat) => cat !== category)
    );

  // --------- Effects ---------

  // if report is not valid, redirect to home and set error status
  useEffect(() => {
    if (!isReportValid) {
      console.log("Report is not valid, redirecting to home.");
      setStatus({ kind: "error", message: NO_REPORT_ERROR });
      router.replace(HOME_ROUTE);
    } else {
      setStatus({ kind: "idle" });
    }
  }, [isReportValid, router, setStatus]);

  // only populate budget when report is valid
  useEffect(() => {
    if (!isReportValid) return;

    const initialBudgets: Budget = {};
    validatedReport!.proposedBudget.forEach((budget) => {
      initialBudgets[budget.name] = {
        value: budget.value,
        explanation: budget.explanation,
      };
    });
    setBudgets(initialBudgets);
  }, [isReportValid, validatedReport, setBudgets]);

  // --------- Memoized calculations ---------
  // total budget calculation
  // memoized total budget
  const totalBudget = useMemo(() => {
    // sum will be stored total
    // ["Food", {value: 200, explanation: "..." }]
    // get the category and the value from the array entries
    // if the category is not deleted add to total
    return Object.entries(budgets).reduce((total, [category, { value }]) => {
      if (!deletedCategories.includes(category)) return total + value;
      return total;
    }, 0);
  }, [budgets, deletedCategories]);

  const categoryMetadata = useMemo(() => {
    const metadata: Record<string, Omit<CategoryData, "total">> = {};

    // get only transactions that have been categorized
    // meaning with a regularity type
    const categorizeTxs = validatedTransactions.filter(
      (transaction) => transaction.regularityType
    );

    // get unique categories
    const categories = [...new Set(categorizeTxs.map((tx) => tx.category))];
    // go through each category and get the dominant type
    categories.forEach((category) => {
      // get all the transactions for that category
      const txsInCategory = categorizeTxs.filter(
        (t) => t.category === category
      );
      // for this category track how many keep, treat, cut transactions
      const typeCounts: Record<string, number> = { keep: 0, treat: 0, cut: 0 };

      txsInCategory.forEach((tx) => {
        // increment the count for the type
        if (tx.regularityType) typeCounts[tx.regularityType]++;
      });
      // get the category type with the highest count
      const dominantType = Object.keys(typeCounts).reduce((a, b) =>
        typeCounts[a] > typeCounts[b] ? a : b
      ) as RegularityType;
      // store the metadata
      metadata[category] = { dominantType, count: txsInCategory.length };
    });
    return metadata;
  }, [validatedTransactions]);

  // total spending calculation
  const totalSpending =
    validatedReport?.spendingBreakdown?.cut +
    validatedReport?.spendingBreakdown?.treat +
    validatedReport?.spendingBreakdown?.keep;

  // spending breakdown data for pie chart
  const spendingBreakdownData = [
    { name: "Keep", value: validatedReport?.spendingBreakdown?.keep },
    { name: "Treat", value: validatedReport?.spendingBreakdown?.treat },
    {
      name: "Reduce / Eliminate",
      value: validatedReport?.spendingBreakdown?.cut,
    },
  ].filter((item) => item.value > 0);

  // sort by the category with the highest spending
  const spendingByCategoryData = useMemo(() => {
    if (!validatedReport?.spendingByCategory) return [];
    return [...validatedReport.spendingByCategory].sort(
      (a, b) => b.value - a.value
    );
  }, [validatedReport?.spendingByCategory]);

  const filteredTransactions = useMemo(() => {
    // if it is all,
    // return all the transactions with a regularity type
    if (filterType === "all")
      return validatedTransactions.filter(
        (transaction) => transaction.regularityType
      );
    // ottherwise we have a filter type
    // so return all the transactions with a regularity type that matches the filter type
    return validatedTransactions.filter(
      (transaction) => transaction.regularityType === filterType
    );
  }, [validatedTransactions, filterType]);

  const filteredAggregatedCategories = useMemo(() => {
    // this should only be when detailed view is category
    if (detailedView !== "category") return [];
    // define a category map to aggregate data
    const categoryMap: Record<string, CategoryData> = {};

    filteredTransactions.forEach((transaction) => {
      // check if it is in the category map
      if (!categoryMap[transaction.category]) {
        // if it is not, initialize it
        // everything 0 for now
        categoryMap[transaction.category] = {
          total: 0,
          dominantType: transaction.regularityType as RegularityType,
          count: 0,
        };
      }
      // this increments the total and count
      // for that category
      categoryMap[transaction.category].total += transaction.amount;
      categoryMap[transaction.category].count += 1;
    });
    // b[1] is the data, b[0] is the category name
    // compare the total spending
    // sort by highest spending
    return Object.entries(categoryMap).sort((a, b) => b[1].total - a[1].total);
  }, [filteredTransactions, detailedView, categoryMetadata]);

  // memoized to not have have to calculate this everytime
  const visibleBudgetItems = useMemo(() => {
    return (
      Object.entries(budgets)
        // get the category name from budgets
        // using [] extracts the key value pair
        // and if theres only one value inside the array then it defaults
        // to the key
        .filter(([category]) => !deletedCategories.includes(category))
        // sort by category with highest budget value first
        .sort((budgetA, budgetB) => budgetB[1].value - budgetA[1].value)
    );
  }, [budgets, deletedCategories]);

  // --------- don't render if report is invalid ---------
  if (!isReportValid) {
    // could return a small loader instead if you want
    return null;
  }

  return (
    <div className="w-full max-w-6xl mx-auto p-4 md:p-6 space-y-8 animate-fade-in text-slate-800 dark:text-slate-100">
      <div className="text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-slate-800 dark:text-slate-100">
          Your Financial Summary
        </h1>
        <p className="text-lg text-slate-500 dark:text-slate-400 mt-2">
          Based on {validatedAnalysisPeriod} of your transactions.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 py-2">
        <div className="flex items-center bg-slate-200 dark:bg-slate-700 rounded-full p-1">
          <button
            onClick={() => setSavingsMode("normal")}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
              savingsMode === "normal"
                ? "bg-white dark:bg-slate-800 shadow"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            Normal
          </button>
          <button
            onClick={() => setSavingsMode("aggressive")}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
              savingsMode === "aggressive"
                ? "bg-white dark:bg-slate-800 shadow"
                : "text-slate-600 dark:text-slate-400"
            }`}
          >
            Aggressive
          </button>
        </div>
        <div className="flex items-center gap-2">
          {/* <button onClick={handleExportPDF} className="text-sm font-semibold text-slate-600 bg-white border border-slate-300 px-4 py-1.5 rounded-full hover:bg-slate-100">Export PDF</button> */}
          {/* <button onClick={handleExportExcel} className="text-sm font-semibold text-slate-600 bg-white border border-slate-300 px-4 py-1.5 rounded-full hover:bg-slate-100">Export Excel</button> */}
        </div>
      </div>

      <div
        ref={reportRef}
        className="space-y-8 bg-slate-50 dark:bg-slate-950 p-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">
              TOTAL MONTHLY SPENDING
            </p>
            <p className="text-4xl font-extrabold text-slate-800 dark:text-slate-100">
              ${totalSpending.toFixed(2)}
            </p>
          </div>
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">
              TREAT SPENDING
            </p>
            <p className="text-4xl font-extrabold text-amber-600 dark:text-amber-400">
              ${validatedReport.spendingBreakdown.treat.toFixed(2)}
            </p>
          </div>
          <div className="bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 border p-6 rounded-2xl">
            <p className="text-emerald-800 dark:text-emerald-300 text-sm font-medium">
              RECOMMENDED BUDGET
            </p>
            <p className="text-4xl font-extrabold text-emerald-600 dark:text-emerald-400">
              {previewTotalBudget !== null
                ? `$${previewTotalBudget.toFixed(2)}`
                : `$${totalBudget.toFixed(2)}`}
            </p>
            <p className="text-emerald-500 dark:text-emerald-400 text-xs transition-opacity">
              {previewTotalBudget !== null ? "Preview" : "/month"}
            </p>
          </div>
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-center gap-2 text-slate-500 dark:text-slate-400 text-sm font-medium">
              <ArrowTrendingUpIcon className="w-5 h-5" />
              <span>POTENTIAL SAVINGS</span>
            </div>
            <p className="text-4xl font-extrabold text-emerald-600 dark:text-emerald-400">
              ${validatedReport.potentialSavings[savingsMode].toFixed(2)}
            </p>
            <p className="text-slate-400 dark:text-slate-500 text-xs">
              You could save this much each month
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
            <h3 className="text-xl font-bold dark:text-slate-100 mb-2">
              Expense Breakdown
            </h3>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={spendingBreakdownData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={110}
                  innerRadius={80}
                  paddingAngle={2}
                  labelLine={false}
                  label={({
                    cx,
                    cy,
                    midAngle,
                    innerRadius,
                    outerRadius,
                    percent,
                  }) => {
                    const radius =
                      innerRadius + (outerRadius - innerRadius) * 0.5;
                    const x =
                      cx +
                      radius * Math.cos((-(midAngle || 0) * Math.PI) / 180);
                    const y =
                      cy +
                      radius * Math.sin((-(midAngle || 0) * Math.PI) / 180);
                    return (
                      <text
                        x={x}
                        y={y}
                        fill="white"
                        textAnchor="middle"
                        dominantBaseline="central"
                        className="font-bold text-lg dark:fill-slate-100"
                      >
                        {`${((percent || 0) * 100).toFixed(0)}%`}
                      </text>
                    );
                  }}
                >
                  {spendingBreakdownData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={PIE_COLORS[index % PIE_COLORS.length]}
                      stroke="none"
                    />
                  ))}
                </Pie>
                <Legend wrapperStyle={{ bottom: 0 }} />
                <Tooltip
                  formatter={(value: number) => `$${value.toFixed(2)}`}
                />
              </PieChart>
            </ResponsiveContainer>
            <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-2">
              Your spending split by category type.
            </p>
          </div>
          <div className="lg:col-span-3 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
            <h3 className="text-2xl font-bold dark:text-slate-100 flex items-center gap-2 mb-4">
              <SparklesIcon className="w-6 h-6 text-emerald-500" /> Biggest
              Budget Opportunities
            </h3>
            <div className="space-y-4">
              {validatedReport.biggestLeaks.map((group) => (
                <div key={group.type}>
                  <h4 className="font-bold text-lg dark:text-slate-200 mb-2 flex items-center gap-2">
                    <span
                      className={
                        typeDisplayMap[
                          group.type.toLowerCase().startsWith("reduce")
                            ? "cut"
                            : (group.type.toLowerCase() as "keep" | "treat")
                        ].color
                      }
                    >
                      {React.createElement(
                        typeDisplayMap[
                          group.type.toLowerCase().startsWith("reduce")
                            ? "cut"
                            : (group.type.toLowerCase() as "keep" | "treat")
                        ].icon,
                        { className: "w-5 h-5" }
                      )}
                    </span>
                    {group.type} Spending
                  </h4>
                  <ul className="space-y-2 text-slate-700 dark:text-slate-300 pl-7">
                    {group.leaks.map((leak, index) => (
                      <li
                        key={index}
                        className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg"
                      >
                        {leak}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
            <h3 className="text-xl font-bold dark:text-slate-100 mb-4">
              Top Spending Categories
            </h3>
            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
              {spendingByCategoryData.map((category) => (
                <div key={category.name}>
                  <div className="flex justify-between items-center mb-1 text-sm">
                    <span className="font-semibold">{category.name}</span>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                          typeDisplayMap[
                            categoryMetadata[category.name]?.dominantType ||
                              "keep"
                          ].bg
                        } ${
                          typeDisplayMap[
                            categoryMetadata[category.name]?.dominantType ||
                              "keep"
                          ].color
                        }`}
                      >
                        {
                          typeDisplayMap[
                            categoryMetadata[category.name]?.dominantType ||
                              "keep"
                          ].text
                        }
                      </span>
                      <span className="text-slate-600 dark:text-slate-300 font-semibold">
                        ${category.value.toFixed(2)}
                      </span>
                    </div>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5">
                    <div
                      className="bg-emerald-500 h-2.5 rounded-full"
                      style={{
                        width: `${(category.value / totalSpending) * 100}%`,
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col">
            <div className="flex justify-between max-md:flex-col max-md:flex-col-reverse max-md:gap-2 items-start mb-4">
              <div>
                <h3 className="text-xl font-bold dark:text-slate-100">
                  Detailed Expenses
                </h3>
                <div className="flex items-center gap-2 mt-2">
                  <FilterButton
                    setFilterType={setFilterType}
                    type="all"
                    text="All"
                    filterType={filterType}
                  />
                  <FilterButton
                    setFilterType={setFilterType}
                    type="keep"
                    text="Keep"
                    filterType={filterType}
                  />
                  <FilterButton
                    setFilterType={setFilterType}
                    type="treat"
                    text="Treat"
                    filterType={filterType}
                  />
                  <FilterButton
                    setFilterType={setFilterType}
                    type="cut"
                    text="Reduce"
                    filterType={filterType}
                  />
                </div>
              </div>
              <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-full p-1">
                <button
                  onClick={() => setDetailedView("transaction")}
                  className={`px-3 py-1 rounded-full text-sm font-semibold transition-colors ${
                    detailedView === "transaction"
                      ? "bg-white dark:bg-slate-700 shadow-sm"
                      : ""
                  }`}
                >
                  Transactions
                </button>
                <button
                  onClick={() => setDetailedView("category")}
                  className={`px-3 py-1 rounded-full text-sm font-semibold transition-colors ${
                    detailedView === "category"
                      ? "bg-white dark:bg-slate-700 shadow-sm"
                      : ""
                  }`}
                >
                  Categories
                </button>
              </div>
            </div>
            <div className="flex-grow max-h-96 overflow-y-auto pr-2">
              {detailedView === "transaction" ? (
                <ul className="space-y-2">
                  {filteredTransactions.map((tx) => (
                    <li
                      key={tx.id}
                      className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-800 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex-shrink-0 ${
                            typeDisplayMap[tx.regularityType || "keep"].color
                          }`}
                        >
                          {React.createElement(
                            typeDisplayMap[tx.regularityType || "keep"].icon,
                            { className: "w-5 h-5" }
                          )}
                        </span>
                        <div>
                          <p className="font-semibold dark:text-slate-100">
                            {tx.merchant}
                          </p>
                          <p className="text-sm text-slate-500 dark:text-slate-400">
                            {tx.date}
                          </p>
                        </div>
                      </div>
                      <p className="font-bold text-slate-700 dark:text-slate-100">
                        ${tx.amount.toFixed(2)}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <ul className="space-y-2">
                  {filteredAggregatedCategories
                    .slice(
                      0,
                      isDetailedCategoriesExpanded
                        ? filteredAggregatedCategories.length
                        : 5
                    )
                    .map(([name, data]) => {
                      const TypeIcon =
                        typeDisplayMap[data.dominantType as RegularityType]
                          ?.icon;
                      return (
                        <li
                          key={name}
                          className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg"
                        >
                          <div className="flex justify-between items-center">
                            <div className="flex items-center gap-3">
                              <span
                                className={
                                  typeDisplayMap[
                                    data.dominantType as
                                      | "keep"
                                      | "treat"
                                      | "cut"
                                  ]?.color
                                }
                              >
                                {TypeIcon && <TypeIcon className="w-5 h-5" />}
                              </span>
                              <p className="font-semibold dark:text-slate-100">
                                {name}
                              </p>
                            </div>
                            <p className="font-bold text-slate-700 dark:text-slate-100">
                              ${data.total.toFixed(2)}
                            </p>
                          </div>
                          <p className="text-sm text-slate-500 dark:text-slate-400 ml-8">
                            {data.count} transactions · mostly{" "}
                            {data.dominantType}s
                          </p>
                        </li>
                      );
                    })}
                  {filteredAggregatedCategories.length > 5 && (
                    <button
                      onClick={() =>
                        setIsDetailedCategoriesExpanded(
                          !isDetailedCategoriesExpanded
                        )
                      }
                      className="text-sm font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 mt-2"
                    >
                      {isDetailedCategoriesExpanded
                        ? "Show less"
                        : `Show ${
                            filteredAggregatedCategories.length - 5
                          } more...`}
                    </button>
                  )}
                </ul>
              )}
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col">
          <h3 className="text-xl font-bold dark:text-slate-100 mb-4">
            Your Monthly Budget Plan
          </h3>
          <div className="flex-grow max-h-[500px] overflow-y-auto pr-2 space-y-6">
            {visibleBudgetItems.map(([name, { value, explanation }]) => {
              const isEditing = editingBudget?.category === name;
              const spent =
                validatedReport.spendingByCategory.find((c) => c.name === name)
                  ?.value || 0;
              const isAbove = value > 0 && spent > value;
              const progress =
                value > 0 ? Math.min((spent / value) * 100, 100) : 0;

              return (
                <div key={name}>
                  <div className="flex justify-between items-center">
                    <span className="font-semibold dark:text-slate-100">
                      {name}
                    </span>
                    <div className="flex items-center gap-2">
                      {isEditing ? (
                        <input
                          type="number"
                          value={editingBudget.value}
                          onChange={(e) =>
                            handleBudgetInputChange(
                              name,
                              parseFloat(e.target.value) || 0
                            )
                          }
                          onKeyDown={(e) =>
                            e.key === "Enter" && handleSetBudget(name)
                          }
                          onBlur={() => handleSetBudget(name)}
                          className="w-24 text-right p-1 border rounded-md dark:bg-slate-800 dark:border-slate-600 dark:text-slate-100"
                          autoFocus
                        />
                      ) : (
                        <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                          ${value.toFixed(2)}
                        </span>
                      )}
                      <button
                        onClick={() =>
                          isEditing
                            ? handleSetBudget(name)
                            : setEditingBudget({
                                category: name,
                                value: value || 0,
                              })
                        }
                        className="text-slate-400 dark:text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
                      >
                        {isEditing ? (
                          <CheckIcon className="w-5 h-5 text-emerald-600" />
                        ) : (
                          <PencilIcon className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        onClick={() =>
                          setExpandedExplanation(
                            expandedExplanation === name ? null : name
                          )
                        }
                        className={`text-slate-400 dark:text-slate-500 hover:text-slate-800 dark:hover:text-slate-300 ${
                          isAbove ? "text-amber-500" : ""
                        }`}
                      >
                        <InfoIcon className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDeleteCategory(name)}
                        className="text-slate-400 hover:text-red-500 dark:text-slate-500 dark:hover:text-red-400"
                      >
                        <TrashIcon className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  {value > 0 && (
                    <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 mt-1">
                      <div
                        className={`${
                          isAbove ? "bg-amber-500" : "bg-emerald-500"
                        } h-2 rounded-full`}
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                  )}
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex justify-between">
                    <span>
                      ${spent.toFixed(2)} spent | ${value.toFixed(2)}{" "}
                      recommended
                    </span>
                    <span
                      className={`font-bold ${
                        isAbove
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-emerald-600 dark:text-emerald-400"
                      }`}
                    >
                      {isAbove ? "Above recommended" : "On track"}
                    </span>
                  </div>
                  {expandedExplanation === name && (
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 p-2 bg-slate-50 dark:bg-slate-800 rounded-md animate-fade-in">
                      {explanation}
                    </p>
                  )}
                </div>
              );
            })}
            {deletedCategories.length > 0 && (
              <div className="pt-2">
                <p className="text-sm font-semibold dark:text-slate-100">
                  Removed categories:
                </p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {deletedCategories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => restoreDeletedCategories(cat)}
                      className="text-xs bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-1 rounded-full hover:bg-slate-300 dark:hover:bg-slate-700"
                    >
                      Restore {cat}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
          <h3 className="text-xl font-bold dark:text-slate-100 mb-2">
            Empowered Savings Plan
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
            Small, doable actions you can take to save more.
          </p>
          <ul className="space-y-2">
            {validatedReport.recommendations[savingsMode].map((rec, index) => (
              <li
                key={index}
                className="flex items-start gap-3 p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg"
              >
                <CheckIcon className="w-5 h-5 text-emerald-500 mt-1 flex-shrink-0" />
                <span className="text-slate-700 dark:text-slate-200">
                  {rec}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="text-center pt-4">
        <p className="text-slate-600 dark:text-slate-400 mb-2">
          {promptText || "Ready to go deeper?"}
        </p>
        <button
          onClick={onReset}
          className="bg-slate-700 dark:bg-slate-600 text-white font-bold py-3 px-8 rounded-full hover:bg-slate-800 dark:hover:bg-slate-500 transition-colors"
        >
          {resetButtonText || "Add More Statements"}
        </button>
      </div>
    </div>
  );
};
export default Summary;
