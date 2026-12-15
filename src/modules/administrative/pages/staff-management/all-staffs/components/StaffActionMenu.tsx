import { Edit, FileText, MoreVertical, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { StaffRecord } from "../data/mockStaffRecords";

type Props = {
  staff: StaffRecord;
  onEdit?: (staff: StaffRecord) => void;
  onDetails: (staff: StaffRecord) => void;
  onDelete?: (staff: StaffRecord) => void;
};

const StaffActionMenu = ({ staff, onEdit, onDetails, onDelete }: Props) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex h-8 w-8 items-center justify-center rounded-md text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
          aria-label="Actions"
        >
          <MoreVertical size={18} />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        {onEdit && <DropdownMenuItem
          onClick={() => onEdit(staff)}
          className="cursor-pointer gap-2"
        >
          <Edit size={16} />
          <span>Edit</span>
        </DropdownMenuItem>}
        <DropdownMenuItem
          onClick={() => onDetails(staff)}
          className="cursor-pointer gap-2"
        >
          <FileText size={16} />
          <span>Details</span>
        </DropdownMenuItem>
        {onDelete && <DropdownMenuItem
          onClick={() => onDelete(staff)}
          className="cursor-pointer gap-2 text-red-600 focus:text-red-600"
        >
          <Trash2 size={16} />
          <span>Delete</span>
        </DropdownMenuItem>}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default StaffActionMenu;
