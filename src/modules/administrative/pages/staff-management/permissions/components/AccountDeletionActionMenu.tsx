import { Ban, MoreVertical, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { AccountDeletionRecord } from "../data/mockPermissionRecords";

type Props = {
  record: AccountDeletionRecord;
  onBlockAccount: (record: AccountDeletionRecord) => void;
  onDeleteAccount: (record: AccountDeletionRecord) => void;
};

const AccountDeletionActionMenu = ({ record, onBlockAccount, onDeleteAccount }: Props) => {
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
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem
          onClick={() => onBlockAccount(record)}
          className="cursor-pointer gap-2"
        >
          <Ban size={16} />
          <span>Block Account</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => onDeleteAccount(record)}
          className="cursor-pointer gap-2 text-red-600 focus:text-red-600"
        >
          <Trash2 size={16} />
          <span>Delete Account</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default AccountDeletionActionMenu;
