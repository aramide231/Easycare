import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

type Props = {
  roles: string[];          // empty array when no department selected
  value: string;            // selected role label
  onChange: (role: string) => void;
  disabled: boolean;        // true when no department chosen yet
  getLabel?: (role: string) => string;
};

export default function RoleDropdown({ roles, value, onChange, disabled, getLabel = (role) => role }: Props) {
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

  // Close the panel whenever the component becomes disabled (dept cleared)
  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);

  function handleSelect(role: string) {
    onChange(role);
    setOpen(false);
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="relative w-full" ref={ref}>
        {/* Trigger */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => setOpen((prev) => !prev)}
          className={`flex w-full items-center justify-between rounded-md border px-4 py-2 text-sm transition-colors ${
            disabled
              ? "cursor-not-allowed border-gray-300 bg-gray-50 text-[#A5A5A5]"
              : open
                ? "border-primary ring-1 ring-primary bg-white"
                : "border-gray-300 bg-white"
          }`}
        >
          <span className={value && !disabled ? "text-gray-900" : "text-[#A5A5A5]"}>
            {disabled
              ? "Select a department first"
              : value
                ? getLabel(value)
                : "Select role"}
          </span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 transition-transform ${
              disabled ? "text-gray-300" : "text-gray-500"
            } ${open ? "rotate-180" : ""}`}
            aria-hidden
          />
        </button>

        {/* Dropdown panel */}
        {open && !disabled && (
          <ul className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-md border border-gray-200 bg-white shadow-md">
            {roles.map((role) => (
              <li key={role}>
                <button
                  type="button"
                  onClick={() => handleSelect(role)}
                  className="w-full px-4 py-2.5 text-left text-sm text-gray-900 transition-colors hover:bg-gray-50"
                >
                  {getLabel(role)}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Hint text — only shown when disabled */}
      {disabled && (
        <p className="text-xs text-[#A5A5A5]">
          Roles appear after you choose a department
        </p>
      )}
    </div>
  );
}
