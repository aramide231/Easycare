import { useRef, type ReactNode } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { Dialog, DialogOverlay, DialogPortal } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const focus = "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#573FD1] focus-visible:ring-offset-1";
export const adminControl = "mt-1 h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm font-normal text-gray-900 placeholder:text-gray-400 focus:border-[#573FD1] focus:outline-none focus:ring-1 focus:ring-[#573FD1] disabled:bg-gray-50 disabled:text-gray-500";
const button = "inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 " + focus;
export const adminPrimary = button + " bg-[#573FD1] text-white hover:bg-[#4a35b8]";
export const adminSecondary = button + " border border-gray-300 bg-white text-gray-700 hover:bg-gray-50";
export const adminRowAction = "inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-md border border-gray-200 bg-white px-2.5 text-xs font-medium text-[#573FD1] transition-colors hover:border-[#573FD1]/40 hover:bg-indigo-50 disabled:opacity-50 " + focus;
export const adminCard = "overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm";
export const adminTh = "whitespace-nowrap px-5 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500";

const widths = { sm: "max-w-md", md: "max-w-xl", lg: "max-w-3xl" };

/**
 * One dialog for every admin form and record view. Set `guard` while closing would lose work:
 * Escape and outside clicks are then ignored, so only the visible buttons can close it.
 */
export function AdminModal({ open, onClose, title, description, size = "md", guard = false, closeDisabled = false, children }: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  size?: keyof typeof widths;
  guard?: boolean;
  closeDisabled?: boolean;
  children: ReactNode;
}) {
  const blocked = guard || closeDisabled;
  const opener = useRef<HTMLElement | null>(null);
  const keepOpen = (event: Event) => { if (blocked) event.preventDefault(); };
  return <Dialog open={open} onOpenChange={(next) => { if (!next && !closeDisabled) onClose(); }}>
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        {...(description ? {} : { "aria-describedby": undefined })}
        onEscapeKeyDown={keepOpen}
        onInteractOutside={keepOpen}
        onCloseAutoFocus={() => opener.current?.focus()}
        onOpenAutoFocus={(event) => {
          opener.current = document.activeElement as HTMLElement | null;
          const first = (event.currentTarget as HTMLElement).querySelector<HTMLElement>("[data-modal-body] :is(input,select,textarea):not(:disabled)");
          if (first) { event.preventDefault(); first.focus(); }
        }}
        className={cn("fixed left-1/2 top-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl bg-white text-gray-900 shadow-2xl focus:outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0", widths[size])}
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-gray-200 px-6 py-4">
          <div className="min-w-0">
            <DialogPrimitive.Title className="break-words text-lg font-semibold">{title}</DialogPrimitive.Title>
            {description && <DialogPrimitive.Description className="mt-1 text-sm text-gray-500">{description}</DialogPrimitive.Description>}
          </div>
          <DialogPrimitive.Close disabled={closeDisabled} aria-label="Close" className={"-mr-2 rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-40 " + focus}>
            <X className="h-5 w-5" aria-hidden />
          </DialogPrimitive.Close>
        </div>
        {children}
      </DialogPrimitive.Content>
    </DialogPortal>
  </Dialog>;
}
/** Put this on a form that directly contains ModalBody and ModalFooter so the body scrolls and the buttons stay visible. */
export const modalForm = "flex min-h-0 flex-1 flex-col";
export function ModalBody({ className, children }: { className?: string; children: ReactNode }) {
  return <div data-modal-body className={cn("min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5", className)}>{children}</div>;
}
export function ModalFooter({ children }: { children: ReactNode }) {
  return <div className="flex shrink-0 flex-wrap justify-end gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4">{children}</div>;
}

export function PageHeader({ title, description, id, children }: { title: string; description?: ReactNode; id?: string; children?: ReactNode }) {
  return <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
    <div className="min-w-0">
      <h1 id={id} className="text-xl font-semibold text-gray-900">{title}</h1>
      {description && <p className="mt-1 max-w-3xl text-sm text-gray-500">{description}</p>}
    </div>
    {children && <div className="flex flex-wrap gap-3">{children}</div>}
  </div>;
}

const tones = {
  green: "bg-green-50 text-green-800 ring-green-600/20",
  amber: "bg-amber-50 text-amber-900 ring-amber-600/20",
  red: "bg-red-50 text-red-800 ring-red-600/20",
  gray: "bg-gray-100 text-gray-600 ring-gray-500/20",
};
export type Tone = keyof typeof tones;
export function Badge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return <span className={"inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset " + tones[tone]}>{children}</span>;
}
export const AccountStatus = ({ active }: { active: boolean }) => <Badge tone={active ? "green" : "gray"}>{active ? "Active" : "Inactive"}</Badge>;

export function Notice({ tone, children }: { tone: "error" | "warning"; children: ReactNode }) {
  return <div role={tone === "error" ? "alert" : "status"} className={"rounded-lg border p-4 text-sm " +
    (tone === "error" ? "border-red-200 bg-red-50 text-red-800" : "border-amber-200 bg-amber-50 text-amber-900")}>{children}</div>;
}
export function NameAvatar({ name }: { name: string }) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join("");
  return <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-[#573FD1]">{initials}</span>;
}
export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="px-6 py-12 text-center">
    <p className="text-sm font-medium text-gray-900">{title}</p>
    {children && <div className="mt-1 text-sm text-gray-500">{children}</div>}
  </div>;
}
export function TableSkeleton({ label }: { label: string }) {
  return <div role="status" className="space-y-4 p-5">
    <span className="sr-only">{label}</span>
    {Array.from({ length: 5 }, (_, row) => <div key={row} aria-hidden className="h-9 animate-pulse rounded-lg bg-gray-100" />)}
  </div>;
}
export function DetailList({ items }: { items: { label: string; value: ReactNode }[] }) {
  return <dl className="divide-y divide-gray-100 text-sm">
    {items.map(({ label, value }) => <div key={label} className="grid gap-1 py-2.5 sm:grid-cols-[11rem_1fr] sm:gap-4">
      <dt className="text-gray-500">{label}</dt><dd className="min-w-0 break-words font-medium text-gray-900">{value}</dd>
    </div>)}
  </dl>;
}
export function PageFooter({ summary, page, lastPage, disabled = false, label, onPage }: {
  summary: string; page: number; lastPage: number; disabled?: boolean; label: string; onPage: (page: number) => void;
}) {
  return <nav aria-label={label} className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 px-5 py-3 text-sm text-gray-600">
    <span>{summary}{lastPage > 1 && <> · Page {page} of {lastPage}</>}</span>
    {lastPage > 1 && <div className="flex gap-2">
      <button type="button" className={adminSecondary} disabled={disabled || page <= 1} onClick={() => onPage(page - 1)}>Previous</button>
      <button type="button" className={adminSecondary} disabled={disabled || page >= lastPage} onClick={() => onPage(page + 1)}>Next</button>
    </div>}
  </nav>;
}
