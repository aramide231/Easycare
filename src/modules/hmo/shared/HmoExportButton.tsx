import { useState } from "react";
import { Share2 } from "lucide-react";
import HmoDownloadReport from "./HmoDownloadReport";

// ─── Props ────────────────────────────────────────────────────────────────────

interface HmoExportButtonProps {
  reportTitle: string;
  tableRef?: React.RefObject<HTMLTableElement | null>;
}

// ─── Component ────────────────────────────────────────────────────────────────

const HmoExportButton: React.FC<HmoExportButtonProps> = ({
  reportTitle,
  tableRef,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="flex items-center rounded-lg border border-[#573FD1] bg-purple-50 px-3 py-2 text-sm font-medium text-[#573FD1] transition hover:bg-purple-100"
      >
        <Share2 fill="currentColor" className="mr-2 h-4 w-4 shrink-0" />
        Export
      </button>

      <HmoDownloadReport
        reportTitle={reportTitle}
        tableRef={tableRef}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </>
  );
};

export default HmoExportButton;
