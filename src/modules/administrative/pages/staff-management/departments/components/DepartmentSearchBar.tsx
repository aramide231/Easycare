import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
};

const DepartmentSearchBar = ({
  value,
  onChange,
  placeholder = "Search...",
  className,
}: Props) => {
  return (
    <div
      className={cn(
        "relative flex w-full items-center sm:max-w-sm",
        className,
      )}
    >
      <Search
        className="absolute left-3 text-gray-400"
        size={18}
        aria-hidden
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-lg border border-gray-300 bg-white pl-10 pr-4 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]"
      />
    </div>
  );
};

export default DepartmentSearchBar;
