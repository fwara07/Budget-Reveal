import { extractTransactions } from "@/lib/ai/gemini";
import { BALANCE_KEYWORDS } from "@/lib/constants/ai";
import { COULD_NOT_EXTRCT_TRANSACTION_ERROR } from "@/lib/constants/ui";
import { Transaction } from "@/types";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const files = formData.getAll("files") as File[];

    const allTransactions: Transaction[] = [];
    for (const file of files) {
      // extract all transactions from the file
      const transactions = await extractTransactions(file);
      allTransactions.push(...transactions);
    }

    // function to check if a line is a balance line
    const isBalanceLine = (line: string): boolean => {
      const upperLine = line.toUpperCase();
      return BALANCE_KEYWORDS.some((keyword) => upperLine.includes(keyword));
    };

    // Make sure we don't include balance lines as transactions
    const cleaned: Transaction[] = allTransactions.filter(
      (transaction) => !isBalanceLine(transaction.merchant)
    );

    // return the cleaned transactions
    return NextResponse.json(cleaned);
  } catch (error) {
    console.error("Error in /api/extract:", error);
    return NextResponse.json(
      { error: COULD_NOT_EXTRCT_TRANSACTION_ERROR },
      { status: 500 }
    );
  }
}
