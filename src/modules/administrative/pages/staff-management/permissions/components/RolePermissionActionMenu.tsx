import { TextSearch, MoreVertical } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { RolePermissionRecord } from "../data/mockPermissionRecords";

type Props = {
  record: RolePermissionRecord;
  onPermission: (record: RolePermissionRecord) => void;
};

const RolePermissionActionMenu = ({ record, onPermission }: Props) => {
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
        <DropdownMenuItem
          onClick={() => onPermission(record)}
          className="cursor-pointer gap-2"
        >
          <TextSearch size={16} />
          <span>Permissions</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default RolePermissionActionMenu;
