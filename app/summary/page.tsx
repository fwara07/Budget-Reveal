import Summary from "@/components/Summary";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Summary of Your Budget",
  description:
    "View a comprehensive summary of your budget, including categorized transactions and insights into your spending habits.",
};

const SummaryPage: React.FC = () => {
  return <Summary />;
};

export default SummaryPage;
