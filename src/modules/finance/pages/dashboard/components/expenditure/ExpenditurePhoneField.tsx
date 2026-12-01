import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

// ─── Dial code data (Africa-first, then global) ───────────────────────────────

type DialOption = { iso: string; flag: string; dial: string; name: string };

const DIAL_OPTIONS: DialOption[] = [
  { iso: "ng", flag: "🇳🇬", dial: "+234", name: "Nigeria" },
  { iso: "gh", flag: "🇬🇭", dial: "+233", name: "Ghana" },
  { iso: "za", flag: "🇿🇦", dial: "+27", name: "South Africa" },
  { iso: "ke", flag: "🇰🇪", dial: "+254", name: "Kenya" },
  { iso: "eg", flag: "🇪🇬", dial: "+20", name: "Egypt" },
  { iso: "cm", flag: "🇨🇲", dial: "+237", name: "Cameroon" },
  { iso: "sn", flag: "🇸🇳", dial: "+221", name: "Senegal" },
  { iso: "ug", flag: "🇺🇬", dial: "+256", name: "Uganda" },
  { iso: "tz", flag: "🇹🇿", dial: "+255", name: "Tanzania" },
  { iso: "rw", flag: "🇷🇼", dial: "+250", name: "Rwanda" },
  { iso: "gb", flag: "🇬🇧", dial: "+44", name: "United Kingdom" },
  { iso: "us", flag: "🇺🇸", dial: "+1", name: "United States" },
  { iso: "ca", flag: "🇨🇦", dial: "+1", name: "Canada" },
  { iso: "de", flag: "🇩🇪", dial: "+49", name: "Germany" },
  { iso: "fr", flag: "🇫🇷", dial: "+33", name: "France" },
  { iso: "in", flag: "🇮🇳", dial: "+91", name: "India" },
  { iso: "ae", flag: "🇦🇪", dial: "+971", name: "UAE" },
];

// ─── Types ────────────────────────────────────────────────────────────────────

type Props = {
  /** Raw phone digits without dial code */
  value: string;
  /** Currently selected country ISO e.g. "ng" */
  dialIso: string;
  onChange: (number: string) => void;
  onDialChange: (iso: string, dial: string) => void;
  label?: string;
};

// ─── Component ────────────────────────────────────────────────────────────────

const ExpenditurePhoneField = ({
  value,
  dialIso,
  onChange,
  onDialChange,
  label = "Phone Number",
}: Props) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapperRef = useRef<HTMLDivElement>(null);

  const selected =
    DIAL_OPTIONS.find((d) => d.iso === dialIso) ?? DIAL_OPTIONS[0];

  const filtered = DIAL_OPTIONS.filter((d) => {
    const q = query.toLowerCase();
    return !q || d.name.toLowerCase().includes(q) || d.dial.includes(q);
  });

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  return (
    // Relative wrapper so the dropdown positions correctly
    <div className="relative" ref={wrapperRef}>
      <label className="mb-1.5 block text-sm font-medium text-gray-700">
        {label}
      </label>

      {/* Input row — matches Figma-spec height / radius / border */}
      <div className="flex h-[45px] w-full rounded-[8px] border-[0.5px] border-black bg-[#FAFAFA] transition focus-within:border-[#573FD1] focus-within:ring-1 focus-within:ring-[#573FD1]">
        {/* Country code trigger */}
        <button
          type="button"
          aria-expanded={open}
          aria-label="Select country dial code"
          onClick={() => setOpen((p) => !p)}
          className="flex h-full shrink-0 items-center gap-1 rounded-l-[8px] border-r border-gray-300 bg-transparent px-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100/60 focus:outline-none"
        >
          <span className="text-base leading-none" aria-hidden>
            {selected.flag}
          </span>
          <span className="tabular-nums">{selected.dial}</span>
          <ChevronDown className="h-3.5 w-3.5 text-gray-500" aria-hidden />
        </button>

        {/* Divider line */}
        <span className="my-auto h-5 w-px bg-gray-300" aria-hidden />

        {/* Number input */}
        <input
          type="tel"
          value={value}
          onChange={(e) =>
            onChange(e.target.value.replace(/[^0-9]/g, "").slice(0, 11))
          }
          placeholder="8012345678"
          className="h-full min-w-0 flex-1 rounded-r-[8px] bg-transparent px-3 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none"
        />
      </div>

      {/* Floating dropdown */}
      {open && (
        <div className="absolute left-0 top-[calc(100%+4px)] z-[60] w-72 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-xl">
          {/* Search bar */}
          <div className="border-b border-gray-100 p-2">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search country or code…"
              autoFocus
              className="h-9 w-full rounded-md border border-gray-200 bg-gray-50 px-2.5 text-sm text-gray-800 placeholder:text-gray-400 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1]"
            />
          </div>
          {/* Options list */}
          <ul className="max-h-52 overflow-y-auto py-1">
            {filtered.length > 0 ? (
              filtered.map((opt) => (
                <li key={`${opt.iso}-${opt.dial}`}>
                  <button
                    type="button"
                    onClick={() => {
                      onDialChange(opt.iso, opt.dial);
                      setOpen(false);
                      setQuery("");
                    }}
                    className={`flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm transition hover:bg-gray-50 ${
                      opt.iso === selected.iso
                        ? "bg-[#573FD1]/10 font-medium text-[#573FD1]"
                        : "text-gray-700"
                    }`}
                  >
                    <span className="text-base" aria-hidden>
                      {opt.flag}
                    </span>
                    <span className="w-12 shrink-0 tabular-nums text-gray-500">
                      {opt.dial}
                    </span>
                    <span className="truncate">{opt.name}</span>
                  </button>
                </li>
              ))
            ) : (
              <li className="px-3 py-4 text-center text-sm text-gray-400">
                No results found.
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
};

export default ExpenditurePhoneField;
