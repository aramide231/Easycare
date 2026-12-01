import { useState } from "react";
import { Eye, EyeOff, BarChart2 } from "lucide-react";
import { splitNaira } from "../../lib/formatCurrency";

type Props = {
  amount: number;
  onHistoryClick?: () => void;
};

const YourExpensesCard = ({ amount, onHistoryClick }: Props) => {
  const [isVisible, setIsVisible] = useState(true); // Default visible per design
  const { integer, decimal } = splitNaira(amount);

  return (
    <div className="relative flex-1 overflow-hidden rounded-[15px] bg-[#573FD1] p-6 text-white shadow-sm">
      <div className="mb-4 flex items-start justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <BarChart2 size={18} />
            <h3 className="text-sm font-normal text-white/90">Your Expenses</h3>
          </div>
          {isVisible ? (
            <div className="flex items-baseline">
              <span className="text-3xl font-bold">{integer}</span>
              <span className="text-lg font-medium">{decimal}</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-3xl font-bold">₦</span>
              <div className="flex gap-1">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="h-2 w-2 rounded-full bg-white/60"
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setIsVisible(!isVisible)}
          className="rounded-lg p-2 transition hover:bg-white/10"
          aria-label={isVisible ? "Hide amount" : "Show amount"}
        >
          {isVisible ? <Eye size={20} /> : <EyeOff size={20} />}
        </button>
      </div>

      {onHistoryClick && (
        <div className="border-t border-white/20 pt-3">
          <button
            type="button"
            onClick={onHistoryClick}
            className="text-sm font-medium text-white underline transition hover:text-white/80"
          >
            History →
          </button>
        </div>
      )}
    </div>
  );
};

export default YourExpensesCard;
