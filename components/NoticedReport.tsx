import { SUMMARY_ROUTE } from "@/lib/constants/ui";
import Link from "next/link";
import React from "react";
import { CrossIcon } from "./MyIcons";

const NoticedReport = () => {
  const [showNotice, setShowNotice] = React.useState(true);

  if (!showNotice) return null;
  return (
    <div className="p-4 bg-blue-100 border-l-4 border-blue-500 text-black rounded-lg mb-4 flex flex-col gap-4">
      <div className="flex flex-row gap-2">
        <div className="w-full">
          We noticed that you already have a report generated. Would you like to
          view that report?
        </div>
        <button className="" onClick={() => setShowNotice(false)}>
          <CrossIcon className="w-6 h-6" />
        </button>
      </div>
      <Link
        className="bg-black text-white px-4 py-2 rounded-full w-fit text-center hover:bg-gray-700"
        href={SUMMARY_ROUTE}
      >
        View Report
      </Link>
    </div>
  );
};

export default NoticedReport;
