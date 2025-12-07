import { AnalysisReport, Transaction } from "@/types";

export const DEMO_REPORT: AnalysisReport = {
  spendingByCategory: [
    { name: "Home Goods", value: 245.8 },
    { name: "Groceries", value: 140.65 },
    { name: "Gas", value: 55.43 },
    { name: "Restaurants", value: 42.0 },
    { name: "Shopping", value: 38.29 },
    { name: "Subscriptions", value: 26.48 },
    { name: "Coffee Shops", value: 10.0 },
  ],
  spendingBreakdown: {
    keep: 196.08,
    treat: 336.09,
    cut: 26.48,
  },
  biggestLeaks: [
    {
      type: "Treat",
      leaks: [
        "Home Goods - $245.80. This large one-off 'treat' purchase at IKEA is your biggest expense this month, offering a clear area for future savings.",
        "Restaurants - $42.00. Dining out is a 'treat' that adds up; being mindful here can make a difference.",
      ],
    },
    {
      type: "Reduce / Eliminate",
      leaks: [
        "Subscriptions - $26.48. Multiple streaming services offer an easy opportunity to 'reduce' and save each month.",
      ],
    },
  ],
  recommendations: {
    normal: [
      "Your budget looks healthy, but you could save an extra $13/month by trimming one streaming service.",
      "Consider reducing restaurant spending by 25% to save about $10/month.",
      "Small purchases like daily coffee add up; making it at home twice a week could save you $8/month.",
    ],
    aggressive: [
      "You could save ~$13/month by reducing your Subscriptions by 50%.",
      "If you want to save more, consider limiting restaurant meals to save up to $42/month.",
      // FIX: Escaped single quote around 'treats' to fix syntax error.
      "By eliminating small daily 'treats' like coffee shops, you could save an additional $10/month.",
    ],
  },
  potentialSavings: {
    normal: 45.0,
    aggressive: 90.0,
  },
  proposedBudget: [
    {
      name: "Groceries",
      value: 140.0,
      explanation:
        "Your grocery spending is consistent. This budget helps you stay on track with essential food costs.",
    },
    {
      name: "Gas",
      value: 55.0,
      explanation:
        "This covers your necessary travel expenses based on your current usage.",
    },
    {
      name: "Shopping",
      value: 25.0,
      explanation:
        "This budget allows for some small online purchases while encouraging more mindful spending.",
    },
    {
      name: "Subscriptions",
      value: 15.0,
      explanation:
        "You can keep one primary subscription and still save. This is a common area for easy budget wins.",
    },
    {
      name: "Restaurants",
      value: 20.0,
      explanation:
        "Reducing dining out is a high-impact way to save. This budget allows for an occasional meal out.",
    },
    // FIX: Escaped single quote around 'treat' to fix syntax error.
    {
      name: "Coffee Shops",
      value: 0,
      explanation:
        "While enjoyable, this is a 'treat' category that can often be eliminated for maximum savings.",
    },
    {
      name: "Home Goods",
      value: 0,
      explanation:
        "Large, one-time purchases like this are not part of a regular monthly budget.",
    },
  ],
};

export const DEMO_TRANSACTIONS: Transaction[] = [
  {
    id: "1",
    date: "2023-10-05",
    merchant: "The Coffee Bean",
    amount: 4.75,
    category: "Coffee Shops",
    aiGuess: { isRecurring: true },
  },
  {
    id: "2",
    date: "2023-10-06",
    merchant: "Spotify",
    amount: 10.99,
    category: "Subscriptions",
    aiGuess: { isRecurring: true },
  },
  {
    id: "3",
    date: "2023-10-08",
    merchant: "Grocery Outlet",
    amount: 78.54,
    category: "Groceries",
    aiGuess: { isRecurring: true },
  },
  {
    id: "4",
    date: "2023-10-10",
    merchant: "Amazon",
    amount: 25.3,
    category: "Shopping",
    aiGuess: { isRecurring: false },
  },
  {
    id: "5",
    date: "2023-10-12",
    merchant: "The Coffee Bean",
    amount: 5.25,
    category: "Coffee Shops",
    aiGuess: { isRecurring: true },
  },
  {
    id: "6",
    date: "2023-10-15",
    merchant: "Gas & Go",
    amount: 55.43,
    category: "Gas",
    aiGuess: { isRecurring: true },
  },
  {
    id: "7",
    date: "2023-10-18",
    merchant: "Netflix",
    amount: 15.49,
    category: "Subscriptions",
    aiGuess: { isRecurring: true },
  },
  {
    id: "8",
    date: "2023-10-20",
    merchant: "IKEA",
    amount: 245.8,
    category: "Home Goods",
    aiGuess: { isOneTime: true },
  },
  {
    id: "9",
    date: "2023-10-22",
    merchant: "Sushi Place",
    amount: 42.0,
    category: "Restaurants",
    aiGuess: { isRecurring: false },
  },
  {
    id: "10",
    date: "2023-10-25",
    merchant: "Amazon",
    amount: 12.99,
    category: "Shopping",
    aiGuess: { isRecurring: false },
  },
  {
    id: "11",
    date: "2023-10-28",
    merchant: "Grocery Outlet",
    amount: 62.11,
    category: "Groceries",
    aiGuess: { isRecurring: true },
  },
];
