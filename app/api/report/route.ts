import { generateReport } from "@/lib/ai/gemini";
import {
  COULD_NOT_GENERATE_REPORT_ERROR,
  MISSING_TRANSACTIONS_OR_MONTH_ERROR,
} from "@/lib/constants/ui";
import { AnalysisReport } from "@/types";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { transactions, months } = await request.json();
    // make sure we have the transactions and month
    if (!transactions || !months) {
      return NextResponse.json(
        { error: MISSING_TRANSACTIONS_OR_MONTH_ERROR },
        { status: 400 }
      );
    }
    // generate the report
    const report: AnalysisReport = await generateReport(transactions, months);
    // return the report as json that will always return an object
    return NextResponse.json(report);
  } catch (error) {
    console.error("Error in /api/report:", error);
    return NextResponse.json(
      { error: COULD_NOT_GENERATE_REPORT_ERROR },
      { status: 500 }
    );
  }
}
