import { useState } from "react";
import { Share2 } from "lucide-react";
import DownloadReport from "@finance/shared/DownloadReport";

type Props = {
  tableRef: React.RefObject<HTMLTableElement | null>;
};

export default function AccountExportMenu({ tableRef }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-10 items-center gap-2 rounded-lg border border-[#573FD1] bg-[#EEECFA] px-4 text-sm font-medium text-[#573FD1] transition hover:bg-[#e5e0f8]"
      >
        <Share2 className="h-4 w-4 shrink-0" aria-hidden />
        <span>Export</span>
      </button>

      <DownloadReport
        reportTitle="Registered Accounts"
        tableRef={tableRef}
        isOpen={open}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
