import { useEffect, useRef, useState } from "react";
import { ChevronDown, ListFilter, Check } from "lucide-react";
import { ACCOUNT_DEPARTMENTS } from "../data/mockAccountRecords";

type Props = {
  value: string;
  onChange: (dept: string) => void;
  departments?: string[];
};

export default function AccountDepartmentFilter({ value, onChange, departments = ACCOUNT_DEPARTMENTS }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleSelect(dept: string) {
    onChange(dept);
    setOpen(false);
  }

  return (
    <div className="relative" ref={ref}>
      {/* Trigger — always purple border + bg */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-10 items-center gap-2 rounded-lg border border-[#573FD1] bg-[#EEECFA] px-4 text-sm font-medium text-[#573FD1] transition hover:bg-[#e5e0f8]"
      >
        <ListFilter className="h-4 w-4 shrink-0" aria-hidden />
        <span>Department</span>
        <ChevronDown
          className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>

      {/* Dropdown panel */}
      {open && (
        <ul className="absolute left-0 top-full z-20 mt-1 min-w-[180px] overflow-hidden rounded-lg border border-gray-200 bg-white shadow-md">
          {departments.map((dept) => (
            <li key={dept}>
              <button
                type="button"
                onClick={() => handleSelect(dept)}
                className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm text-gray-900 hover:bg-gray-50"
              >
                <span
                  className={dept === value ? "font-medium text-[#573FD1]" : ""}
                >
                  {dept}
                </span>
                {dept === value && (
                  <Check className="h-4 w-4 text-[#573FD1]" aria-hidden />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
