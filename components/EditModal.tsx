import { EditModalProps } from "@/types";
import { useState } from "react";

export const EditModal: React.FC<EditModalProps> = ({
  group,
  allCategories,
  onSave,
  onClose,
}) => {
  const [newCategory, setNewCategory] = useState<string>(group.category);

  return (
    <div className="fixed inset-0 bg-black dark:bg-black/80 bg-opacity-50 flex justify-center items-center z-50 animate-fade-in p-4">
      <div className="bg-white dark:bg-slate-900 rounded-lg shadow-xl p-6 w-full max-w-sm text-slate-900 dark:text-slate-100">
        <h3 className="text-lg font-bold mb-2 dark:text-slate-100">
          Set Your Own Category for
        </h3>
        <p className="text-2xl font-bold mb-4 dark:text-slate-100">
          {group.merchant}
        </p>
        <label
          htmlFor="category-input"
          className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1"
        >
          Category
        </label>
        <input
          id="category-input"
          type="text"
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          className="w-full p-2 border border-slate-300 rounded-md shadow-sm focus:ring-emerald-500 focus:border-emerald-500 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          placeholder="e.g., Groceries, Fuel, Entertainment"
        />
        <div className="mt-3 flex flex-wrap gap-2 max-h-24 overflow-y-auto">
          {allCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setNewCategory(cat)}
              className={`text-xs px-2 py-1 rounded-full border transition-colors ${
                newCategory === cat
                  ? "bg-emerald-500 text-white border-emerald-500"
                  : "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-700"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-md bg-slate-100 text-slate-700 font-semibold hover:bg-slate-200 transition-colors dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            Cancel
          </button>
          <button
            onClick={() => onSave(newCategory)}
            className="px-4 py-2 rounded-md bg-emerald-600 text-white font-semibold hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 transition-colors"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditModal;
