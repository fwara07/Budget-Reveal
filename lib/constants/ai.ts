import { Transaction } from "@/types";

// export const EXTRACT_TRANSACTIONS_PROMPT = `Here is a bank statement. Extract the transactions, identifying date, merchant, and amount. Ignore any non-transactional text such as balance or transfers between accounts.
// For each transaction, provide:
// 1.  A likely category (e.g., 'Groceries', 'Utilities', 'Subscriptions').
// 2.  A boolean guess 'isRecurring' (true if it seems like a repeating expense like a subscription, utility bill, or frequent purchase).
// 3.  A boolean guess 'isOneTime' (true if it seems like a large, infrequent purchase like furniture or a down payment).
// The amount should be a positive number.`;

export const EXTRACT_TRANSACTIONS_PROMPT = `
You are reading a bank or card statement.

Your ONLY job is to extract transactions where the user is actually
SPENDING money on goods, services, or cash withdrawals.

In other words: extract **payments, purchases, fees, and ATM withdrawals only**.

For each extracted transaction, return:
1. date
2. merchant / payee description
3. amount as a positive number
4. a likely category (e.g., "Groceries", "Utilities", "Subscriptions")
5. isRecurring: boolean (true if it seems like a repeating expense such as a subscription, rent, phone bill, gym, etc.)
6. isOneTime: boolean (true if it seems like a rare or large purchase, such as furniture, travel, down payment, etc.)

-----------------------------
HARD FILTERING RULES
-----------------------------

1) INCLUDE ONLY REAL SPENDING

Include only:
- purchases / card payments at merchants
- online payments, POS payments
- cash withdrawals / ATM withdrawals
- bill payments (phone, internet, utilities, insurance, rent, etc.)
- bank fees, service charges, interest CHARGED to the account

2) EXCLUDE ANYTHING THAT IS *NOT* SPENDING

You MUST EXCLUDE all of the following, even if the amount is in the "withdrawal" or "debit" column:

- Deposits of any kind
- Salary, payroll, wages
- Government payments, benefits, grants, student aid, scholarships
- Points, rewards, cash back, bonuses
- Refunds, reversals, chargebacks, returns
- Interest PAID to the account
- Internal transfers between the user's own accounts
- Payments to a savings account, line of credit, investment, etc.
- Balance forward, starting/ending balance, running balance lines
- Any adjustment or correction entry

If a transaction looks like **money moving between accounts** or **rewards/points**, you must NOT include it.

3) KEYWORDS THAT MUST BE EXCLUDED

If the description contains ANY of the following patterns,
you must treat it as non-spending and EXCLUDE it:

- "PTS", "POINTS", "REWARD", "CASHBACK"
- "DEP", "DEPOSIT", "MOBILE DEPOSIT", "CHEQUE DEPOSIT"
- "TFR", "TFR-TO", "TFR-FROM", "XFER", "TRANSFER", "TRF"
- "AFE", "STUDENT LOAN", "AID", "GRANT", "SCHOLARSHIP"
- "PAYROLL", "SALARY", "BENEFIT", "INSURANCE REFUND"
- "BALANCE", "BALANCE FORWARD", "STARTING BALANCE", "ENDING BALANCE"

Examples that MUST be excluded:
- "PTS FRM: 47586335581" (points / rewards)
- "AFE-PBPQ" or similar student aid / funding entries
- "TFR-TO 6732630", "TRANSFER TO SAVINGS", "XFER TO CHEQUING"
- "MOBILE DEPOSIT 600.00"
These are NOT spending; do not output them.

4) DEBIT / CREDIT / SIGN LOGIC

- If the statement has separate columns (Debit/Credit, Withdrawal/Deposit, Out/In):
  - Only take rows where the **debit / withdrawal / charge / out** amount is filled.
  - Ignore rows where only the **credit / deposit / in / payment received** amount is filled.

- If the statement uses signs:
  - Negative amounts (e.g. -25.30 or (25.30)) usually mean money leaving the account: these are candidates for spending.
  - Positive amounts that clearly increase the balance are deposits and must be ignored.
  - In your output, always return \`amount\` as a positive number.

5) WHEN IN DOUBT

If you are not sure whether a transaction is spending or a deposit/transfer/reward,
be conservative and **exclude** it.

-----------------------------
SUMMARY
-----------------------------

Your final output must contain ONLY real spending transactions:
payments, purchases, fees, and cash withdrawals that reduce the user's money
in exchange for goods or services.

Do NOT include transfers, deposits, salary, benefits, rewards points,
student aid, internal account moves, or any type of non-spending entry.
`;

export const GENERATE_REPORT_PROMPT = (
  months: number,
  userCategorizedTransactions: Omit<Transaction, "id" | "aiGuess">[]
) => `Here is a list of transactions categorized by a user over a period of ${months} month(s):
    ${JSON.stringify(userCategorizedTransactions, null, 2)}
    
    The user has categorized each expense with a 'regularityType':
    - 'keep': Essential, regular expenses.
    - 'treat': Non-essential, enjoyable purchases.
    - 'cut': Expenses the user wants to reduce or eliminate.

    Your task is to be a friendly, helpful, and personal financial coach. Analyze this data and generate a comprehensive financial report as a single JSON object. Follow these rules strictly:
    
    TONE & STYLE:
    - Your tone must be CALM, SUPPORTIVE, and ENCOURAGING. Avoid analytical, judgmental, or shaming language. Use "Reduce / Eliminate" instead of "Cut" in all user-facing text.
    - All text must be CONCISE. Explanations should be 2-3 sentences max. Recommendations should be one sentence.
    - Make it feel PERSONAL. Use "You" and refer to the user's actual spending numbers.

    CALCULATION RULES:
    1.  The final budget MUST be a monthly budget. Average the spending data over the ${months} month period to get monthly figures for all calculations.
    2.  For the 'proposedBudget', NEVER suggest a budget for a category that is higher than the user's current average monthly spending in that category. Always aim for reduction or maintenance.

    CONTENT RULES:
    3. 'spendingBreakdown': Calculate the total monthly average spending for each of the three regularityTypes: 'keep', 'treat', and 'cut'.
    4. 'biggestLeaks': Group these opportunities by their type ('Treat', 'Reduce / Eliminate'). Provide a soft, personal insight for each leak.
        -   BAD: "Shopping – $26.42. This is your #3 highest regular category and entirely non-essential."
        -   GOOD: "Shopping - $26.42. These 'treat' purchases add up, offering a chance to save."
    5. 'recommendations.aggressive' (Empowered Savings Plan): Reframe these as small, doable actions. Quantify the savings simply.
        -   BAD: "Eliminate all discretionary shopping."
        -   GOOD: "You could save ~$14/month by reducing your shopping 'treats' by 50%."
        -   Use gentle language like "If you'd like to save more, consider..."
    
    Generate the report with the following JSON structure:`;

export const EXTRACT_MODEL = "gemini-2.5-flash";
export const REPORT_MODEL = "gemini-2.5-flash";

export const BALANCE_KEYWORDS = [
  "STARTING BALANCE",
  "OPENING BALANCE",
  "ENDING BALANCE",
  "CLOSING BALANCE",
  "NEW BALANCE",
  "AVAILABLE BALANCE",
];
