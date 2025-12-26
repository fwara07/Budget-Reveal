import { Transaction } from "@/types";

interface TransactionsModalProps {
  transactions: Transaction[];
  merchant: string;
  isOpen: boolean;
  onClose: () => void;
}

export const TransactionsModal: React.FC<TransactionsModalProps> = ({
  transactions,
  merchant,
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black dark:bg-black/80 bg-opacity-50 flex justify-center items-center z-50 animate-fade-in p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-900 rounded-lg shadow-xl p-6 w-full max-w-sm text-slate-900 dark:text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold dark:text-slate-100">{merchant}</h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 text-2xl font-semibold"
          >
            ×
          </button>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
          {transactions.length} transaction
          {transactions.length !== 1 ? "s" : ""}
        </p>

        <div className="space-y-2 max-h-96 overflow-y-auto">
          {transactions.map((transaction) => (
            <div
              key={transaction.id}
              className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-800 rounded-lg"
            >
              <div className="flex-1">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {transaction.merchant}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {new Date(transaction.date).toLocaleDateString()}
                </p>
              </div>
              <p className="font-bold text-slate-800 dark:text-slate-100">
                ${transaction.amount?.toFixed(2)}
              </p>
            </div>
          ))}
        </div>

        <div className="flex justify-end mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-md bg-slate-100 text-slate-700 font-semibold hover:bg-slate-200 transition-colors dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default TransactionsModal;
