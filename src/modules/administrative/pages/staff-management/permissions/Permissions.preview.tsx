import { useState } from "react";
import RolesPermissionTable from "./components/RolesPermissionTable";
import AccountDeletionTable from "./components/AccountDeletionTable";
import GrantPermissionModal from "./components/GrantPermissionModal";
import AccountActionToast from "./components/AccountActionToast";
import type {
  RolePermissionRecord,
  AccountDeletionRecord,
} from "./data/mockPermissionRecords";

type ToastState = {
  isVisible: boolean;
  type: "deleted" | "blocked";
  userName: string;
};

const PermissionsPreview = () => {
  const [selectedRoleRecord, setSelectedRoleRecord] =
    useState<RolePermissionRecord | null>(null);
  const [isPermissionModalOpen, setIsPermissionModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastState>({
    isVisible: false,
    type: "deleted",
    userName: "",
  });

  // Role Permission Handler
  const handlePermission = (record: RolePermissionRecord) => {
    setSelectedRoleRecord(record);
    setIsPermissionModalOpen(true);
  };

  const handlePermissionConfirm = (permissions: any) => {
    console.log("Permissions updated:", permissions);
    // TODO: Implement permission update logic
  };

  // Account Deletion Handlers - Show toast immediately
  const handleBlockAccount = (record: AccountDeletionRecord) => {
    console.log("Block account:", record);
    setToast({
      isVisible: true,
      type: "blocked",
      userName: record.name,
    });
    // TODO: Implement block functionality
  };

  const handleDeleteAccount = (record: AccountDeletionRecord) => {
    console.log("Delete account:", record);
    setToast({
      isVisible: true,
      type: "deleted",
      userName: record.name,
    });
    // TODO: Implement delete functionality
  };

  const handleToastClose = () => {
    setToast((prev) => ({ ...prev, isVisible: false }));
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Toast Notification */}
      <AccountActionToast
        isVisible={toast.isVisible}
        type={toast.type}
        userName={toast.userName}
        onClose={handleToastClose}
      />

      {/* Roles & Permission Table */}
      <RolesPermissionTable onPermission={handlePermission} />

      {/* Account Deletion Request Table */}
      <AccountDeletionTable
        onBlockAccount={handleBlockAccount}
        onDeleteAccount={handleDeleteAccount}
      />

      {/* Grant Permission Modal */}
      <GrantPermissionModal
        record={selectedRoleRecord}
        isOpen={isPermissionModalOpen}
        onClose={() => setIsPermissionModalOpen(false)}
        onConfirm={handlePermissionConfirm}
      />
    </div>
  );
};

export default PermissionsPreview;
