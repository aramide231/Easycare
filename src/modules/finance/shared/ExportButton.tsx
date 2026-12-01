import { useState } from "react";
import { Share2 } from "lucide-react";
import DownloadReport from "./DownloadReport";

interface ExportButtonProps {
  reportTitle: string;
  tableRef?: React.RefObject<HTMLTableElement | null>;
}

const ExportButton: React.FC<ExportButtonProps> = ({
  reportTitle,
  tableRef,
}) => {
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsPopupOpen(true)}
        className="flex items-center rounded-lg bg-purple-50 border border-[#573FD1] px-3 py-1 text-sm font-medium text-[#573FD1] transition hover:bg-purple-100"
      >
        <Share2 fill="currentColor" className="mr-2 h-4 w-4 shrink-0" />
        Export
      </button>

      <DownloadReport
        reportTitle={reportTitle}
        tableRef={tableRef}
        isOpen={isPopupOpen}
        onClose={() => setIsPopupOpen(false)}
      />
    </>
  );
};

export default ExportButton;
