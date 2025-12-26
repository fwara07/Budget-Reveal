import Categorize from "@/components/Categorize";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Categorize Transactions",
  description:
    "Categorize your transactions to gain insights into your spending habits and identify areas for potential savings.",
};

const CategorizePage: React.FC = () => {
  return <Categorize />;
};

export default CategorizePage;
