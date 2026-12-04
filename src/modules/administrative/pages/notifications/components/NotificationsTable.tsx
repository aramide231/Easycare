import { useState, useEffect, useMemo } from "react";
import { Search, Copy } from "lucide-react";
import { toast } from "react-toastify";
import TablePagination from "@/pages/nurse/shared/components/TablePagination";
import { getTotalPages } from "@/pages/nurse/shared/lib/pagination";
import type { Notification } from "../data/types";

// ─── Pagination ───────────────────────────────────────────────────────────────

const PAGE_SIZE = 9;

// ─── Badge helpers ────────────────────────────────────────────────────────────

/**
 * INCOMING badge styles — scrutinized from the design screenshot:
 *
 * CASHIER:            purple text, very light purple bg, purple border
 * CLINICIAN:          white text, solid green bg, no border
 * SONOGRAPHER:        dark gray text, very light gray bg, gray border
 * NURSE:              orange text, very light orange bg, orange border
 * FRONT DESK OFFICER: orange text, very light orange bg, orange border
 */
function getIncomingBadgeClass(role: string): string {
  switch (role) {
    case "CASHIER":
      return "border border-[#8B7EDB] bg-[#F5F3FF] text-[#8B7EDB]";
    case "CLINICIAN":
      return "bg-[#10B981] text-white";
    case "SONOGRAPHER":
      return "border border-[#6B7280] bg-[#F9FAFB] text-[#6B7280]";
    case "NURSE":
      return "border border-[#F97316] bg-[#FFF7ED] text-[#F97316]";
    case "FRONT DESK OFFICER":
      return "border border-[#F97316] bg-[#FFF7ED] text-[#F97316]";
    default:
      return "border border-gray-300 bg-gray-50 text-gray-600";
  }
}

/**
 * REQUEST TYPE badge styles — scrutinized from the design screenshot:
 *
 * SIGN-UP:        purple text, very light purple bg, purple border
 * DELETE REQUEST: gray text, very light gray bg, gray border
 * REPORT DOWN:    orange text, very light orange bg, orange border
 * PAYMENT:        purple text, very light purple bg, purple border
 */
function getRequestTypeBadgeClass(type: string): string {
  switch (type) {
    case "SIGN-UP":
      return "border border-[#8B7EDB] bg-[#F5F3FF] text-[#8B7EDB]";
    case "DELETE REQUEST":
      return "border border-[#6B7280] bg-[#F9FAFB] text-[#6B7280]";
    case "REPORT DOWN":
      return "border border-[#F97316] bg-[#FFF7ED] text-[#F97316]";
    case "PAYMENT":
      return "border border-[#8B7EDB] bg-[#F5F3FF] text-[#8B7EDB]";
    default:
      return "border border-gray-300 bg-gray-50 text-gray-600";
  }
}

// ─── Props ────────────────────────────────────────────────────────────────────

type Props = {
  notifications: Notification[];
};

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * Notifications table — pixel-faithful to the design screenshot.
 *
 * Header: "Notification" (medium weight) + search input inline beside it
 *
 * Columns: S/N | INCOMING | NAME | REQUEST TYPE | DATE | TIME | OTP | CODE | ACTION
 *
 * Notable cells:
 *  - INCOMING / REQUEST TYPE: small rounded pill badges with variant colours
 *  - NAME: name in medium gray + phone in small muted gray below
 *  - DATE|TIME: date in medium gray + time in small muted gray below
 *  - OTP: bold code text + copy icon button
 *  - CODE: compact card-like rounded input, very light gray bg, muted placeholder
 *  - ACTION: green filled "SEND" button, uppercase, rounded
 */
const NotificationsTable = ({ notifications }: Props) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [otpInputs, setOtpInputs] = useState<Record<number, string>>({});

  // ── Filter ────────────────────────────────────────────────────────────────

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return notifications;
    return notifications.filter(
      (n) =>
        n.name.toLowerCase().includes(q) || n.phone.toLowerCase().includes(q),
    );
  }, [notifications, searchTerm]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const totalPages = getTotalPages(filtered.length, PAGE_SIZE);

  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) setCurrentPage(totalPages);
  }, [totalPages, currentPage]);

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleCopyOtp = (otp: string) => {
    navigator.clipboard.writeText(otp);
    toast.success(`OTP "${otp}" copied`);
  };

  const handleOtpInputChange = (id: number, value: string) => {
    setOtpInputs((prev) => ({ ...prev, [id]: value }));
  };

  const handleSend = (notification: Notification) => {
    const entered = otpInputs[notification.id] || "";
    if (!entered.trim()) {
      toast.error("Please enter OTP code");
      return;
    }
    if (entered.trim().toUpperCase() === notification.otp.toUpperCase()) {
      toast.success(`OTP verified for ${notification.name}`);
      setOtpInputs((prev) => ({ ...prev, [notification.id]: "" }));
    } else {
      toast.error("OTP does not match");
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
      {/* ── Header: title + search side-by-side ─────────────────────────── */}
      <div className="flex items-center gap-4 border-b border-gray-100 px-6 py-4">
        {/* Title */}
        <h2 className="shrink-0 text-base font-semibold text-gray-800">
          Notification
        </h2>

        {/* Search — icon + divider + input */}
        <div className="flex items-center rounded-lg border border-[#D4D4D4] bg-white px-3 py-2 w-full max-w-xs">
          <Search
            className="h-3.5 w-3.5 shrink-0 text-gray-400"
            strokeWidth={2}
            aria-hidden
          />
          <span className="mx-2.5 h-4 w-px shrink-0 bg-[#D4D4D4]" aria-hidden />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search with Surname or Phone number"
            className="min-w-0 flex-1 border-0 bg-transparent text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-0"
          />
        </div>
      </div>

      {/* ── Table ───────────────────────────────────────────────────────── */}
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          {/* Column headers — uppercase, muted gray, small tracking */}
          <thead>
            <tr className="border-b border-gray-100">
              {[
                "S/N",
                "INCOMING",
                "NAME",
                "REQUEST TYPE",
                "DATE | TIME",
                "OTP",
                "CODE",
                "ACTION",
              ].map((col) => (
                <th
                  key={col}
                  className="whitespace-nowrap px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-gray-400"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {paginated.length > 0 ? (
              paginated.map((n, rowIdx) => {
                const rowNum = (currentPage - 1) * PAGE_SIZE + rowIdx + 1;

                return (
                  <tr
                    key={n.id}
                    className="border-b border-gray-100 last:border-0 transition-colors hover:bg-gray-50/60"
                  >
                    {/* S/N */}
                    <td className="whitespace-nowrap px-4 py-3.5 text-sm text-gray-500">
                      {rowNum}
                    </td>

                    {/* INCOMING — role badge */}
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${getIncomingBadgeClass(n.incoming)}`}
                      >
                        {n.incoming}
                      </span>
                    </td>

                    {/* NAME — name + phone */}
                    <td className="px-4 py-3.5">
                      <p className="text-sm font-medium text-gray-700">
                        {n.name}
                      </p>
                      <p className="mt-0.5 text-xs text-gray-400">{n.phone}</p>
                    </td>

                    {/* REQUEST TYPE — badge */}
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${getRequestTypeBadgeClass(n.requestType)}`}
                      >
                        {n.requestType}
                      </span>
                    </td>

                    {/* DATE | TIME */}
                    <td className="px-4 py-3.5">
                      <p className="whitespace-nowrap text-sm text-gray-700">
                        {n.date}
                      </p>
                      <p className="mt-0.5 text-xs text-gray-400">{n.time}</p>
                    </td>

                    {/* OTP — code text + copy icon */}
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-semibold text-gray-800">
                          {n.otp}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyOtp(n.otp)}
                          className="flex h-5 w-5 items-center justify-center rounded text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                          aria-label="Copy OTP"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                      </div>
                    </td>

                    {/* CODE — small card-like input */}
                    <td className="px-4 py-3.5">
                      <input
                        type="text"
                        value={otpInputs[n.id] || ""}
                        onChange={(e) =>
                          handleOtpInputChange(n.id, e.target.value)
                        }
                        placeholder="...copy or enter same OTP into the box"
                        className="w-[180px] rounded-md border-0 bg-gray-100/80 px-2.5 py-1.5 text-[11px] text-gray-500 placeholder:text-gray-400 focus:bg-gray-100 focus:outline-none focus:ring-1 focus:ring-gray-300"
                      />
                    </td>

                    {/* ACTION — green SEND button */}
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => handleSend(n)}
                        className="rounded-md bg-green-500 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-white transition-colors hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-offset-1"
                      >
                        Send
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan={8}
                  className="py-10 text-center text-sm text-gray-400"
                >
                  No notifications found
                  {searchTerm ? ` for "${searchTerm}"` : ""}.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ── Pagination ──────────────────────────────────────────────────── */}
      {totalPages > 1 && (
        <div className="border-t border-gray-100 px-4 py-3">
          <TablePagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </div>
  );
};

export default NotificationsTable;
