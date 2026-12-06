import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Department } from "../data/departmentRoles";

type Props = {
  departments: Department[];
  value: string;        // selected department id
  onChange: (id: string) => void;
};

export default function DepartmentDropdown({
  departments,
  value,
  onChange,
}: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const selected = departments.find((d) => d.id === value);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleSelect(dept: Department) {
    if (dept.disabled) return;
    onChange(dept.id);
    setOpen(false);
  }

  return (
    <div className="relative w-full" ref={ref}>
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between rounded-md border px-4 py-2 text-sm transition-colors ${
          open
            ? "border-primary ring-1 ring-primary"
            : "border-gray-300"
        } bg-white`}
      >
        <span className={selected ? "text-gray-900" : "text-[#A5A5A5]"}>
          {selected ? selected.label : "Select department"}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-gray-500 transition-transform ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden
        />
      </button>

      {/* Dropdown panel */}
      {open && (
        <ul className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-md border border-gray-200 bg-white shadow-md">
          {departments.map((dept) => (
            <li key={dept.id}>
              <button
                type="button"
                disabled={dept.disabled}
                onClick={() => handleSelect(dept)}
                className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-sm transition-colors ${
                  dept.disabled
                    ? "cursor-not-allowed text-[#A5A5A5]"
                    : "text-gray-900 hover:bg-gray-50"
                }`}
              >
                <span>{dept.label}</span>
                {dept.disabled && (
                  <span className="text-xs text-[#A5A5A5]">Disabled</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
