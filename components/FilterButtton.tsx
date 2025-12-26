import { FilterType } from "@/types";

export const FilterButton: React.FC<{
  type: FilterType;
  text: string;
  setFilterType: (type: FilterType) => void;
  filterType: FilterType;
}> = ({ type, text, setFilterType, filterType }) => (
  <button
    onClick={() => setFilterType(type)}
    className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
      filterType === type
        ? "bg-slate-700 text-white dark:bg-slate-200 dark:text-slate-900"
        : "bg-slate-200 text-slate-600 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
    }`}
  >
    {text}
  </button>
);
