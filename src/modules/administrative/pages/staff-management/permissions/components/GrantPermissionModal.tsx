import { useState } from "react";
import { ChevronLeft } from "lucide-react";
import type { RolePermissionRecord } from "../data/mockPermissionRecords";

type DepartmentPermissions = {
  department: string;
  create: boolean;
  delete: boolean;
  edit: boolean;
  update: boolean;
  view: boolean;
};

type Props = {
  record: RolePermissionRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (permissions: DepartmentPermissions[]) => void;
};

const DEPARTMENTS = [
  "Administrative",
  "Clinical",
  "Diagnostics",
  "Radiology",
  "Nursing",
  "HMO",
  "Finance",
  "Pharmacy",
  "Information Tech",
];

const GrantPermissionModal = ({
  // record,
  isOpen,
  onClose,
  onConfirm,
}: Props) => {
  const [permissions, setPermissions] = useState<DepartmentPermissions[]>(
    DEPARTMENTS.map((dept) => ({
      department: dept,
      create: false,
      delete: false,
      edit: false,
      update: false,
      view: false,
    })),
  );

  if (!isOpen) return null;

  const handleCheckboxChange = (
    index: number,
    permission: keyof Omit<DepartmentPermissions, "department">,
  ) => {
    setPermissions((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, [permission]: !item[permission] } : item,
      ),
    );
  };

  const handleMarkAll = (index: number) => {
    const allChecked = Object.values(permissions[index])
      .filter((val) => typeof val === "boolean")
      .every((val) => val);

    setPermissions((prev) =>
      prev.map((item, i) =>
        i === index
          ? {
              ...item,
              create: !allChecked,
              delete: !allChecked,
              edit: !allChecked,
              update: !allChecked,
              view: !allChecked,
            }
          : item,
      ),
    );
  };

  const isAllChecked = (index: number) => {
    const perm = permissions[index];
    return perm.create && perm.delete && perm.edit && perm.update && perm.view;
  };

  const handleConfirm = () => {
    onConfirm(permissions);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="relative w-full max-w-3xl rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="border-b border-gray-200 px-6 py-5">
          <button
            onClick={onClose}
            className="mb-4 flex h-8 w-8 items-center justify-center rounded-lg border border-gray-300 text-gray-600 transition hover:bg-gray-50"
          >
            <ChevronLeft size={18} />
          </button>
          <h2 className="mb-1 text-xl font-bold text-gray-900">Permission</h2>
          <p className="text-sm text-gray-500">
            Edit the permission of each departments
          </p>
        </div>

        {/* Table */}
        <div className="max-h-[60vh] overflow-y-auto px-6 py-6">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                  S/N
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                  DEPARTMENT
                </th>
                <th className="px-3 py-3 text-center text-xs font-medium uppercase tracking-wide text-gray-500">
                  MARK ALL
                </th>
                <th className="px-3 py-3 text-center text-xs font-medium uppercase tracking-wide text-gray-500">
                  CREATE
                </th>
                <th className="px-3 py-3 text-center text-xs font-medium uppercase tracking-wide text-gray-500">
                  DELETE
                </th>
                <th className="px-3 py-3 text-center text-xs font-medium uppercase tracking-wide text-gray-500">
                  EDIT
                </th>
                <th className="px-3 py-3 text-center text-xs font-medium uppercase tracking-wide text-gray-500">
                  UPDATE
                </th>
                <th className="px-3 py-3 text-center text-xs font-medium uppercase tracking-wide text-gray-500">
                  VIEW
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {permissions.map((perm, index) => {
                const isDisabled =
                  perm.department === "Administrative" ||
                  perm.department === "Information Tech";
                const checkboxClass = isDisabled
                  ? "h-5 w-5 cursor-not-allowed rounded border-gray-300 text-[#573FD1] opacity-50"
                  : "h-5 w-5 cursor-pointer rounded border-gray-300 text-[#573FD1] focus:ring-[#573FD1] focus:ring-offset-0";
                return (
                  <tr
                    key={index}
                    className={isDisabled ? "" : "hover:bg-gray-50"}
                  >
                    <td
                      className={`px-3 py-4 ${
                        isDisabled ? "text-gray-400" : "text-gray-700"
                      }`}
                    >
                      {index + 1}
                    </td>
                    <td
                      className={`px-3 py-4 font-medium ${
                        isDisabled ? "text-gray-400" : "text-gray-900"
                      }`}
                    >
                      {perm.department}
                    </td>
                    <td className="px-3 py-4 text-center">
                      <input
                        type="checkbox"
                        checked={isAllChecked(index)}
                        onChange={() => handleMarkAll(index)}
                        disabled={isDisabled}
                        className={checkboxClass}
                      />
                    </td>
                    <td className="px-3 py-4 text-center">
                      <input
                        type="checkbox"
                        checked={perm.create}
                        onChange={() => handleCheckboxChange(index, "create")}
                        disabled={isDisabled}
                        className={checkboxClass}
                      />
                    </td>
                    <td className="px-3 py-4 text-center">
                      <input
                        type="checkbox"
                        checked={perm.delete}
                        onChange={() => handleCheckboxChange(index, "delete")}
                        disabled={isDisabled}
                        className={checkboxClass}
                      />
                    </td>
                    <td className="px-3 py-4 text-center">
                      <input
                        type="checkbox"
                        checked={perm.edit}
                        onChange={() => handleCheckboxChange(index, "edit")}
                        disabled={isDisabled}
                        className={checkboxClass}
                      />
                    </td>
                    <td className="px-3 py-4 text-center">
                      <input
                        type="checkbox"
                        checked={perm.update}
                        onChange={() => handleCheckboxChange(index, "update")}
                        disabled={isDisabled}
                        className={checkboxClass}
                      />
                    </td>
                    <td className="px-3 py-4 text-center">
                      <input
                        type="checkbox"
                        checked={perm.view}
                        onChange={() => handleCheckboxChange(index, "view")}
                        disabled={isDisabled}
                        className={checkboxClass}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="flex justify-center gap-8 border-t border-gray-200 px-6 py-5">
          <button
            type="button"
            onClick={onClose}
            className="w-40 rounded-lg border border-[#573FD1] bg-white px-6 py-2 text-sm font-semibold text-[#573FD1] transition hover:bg-purple-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="w-40 rounded-lg bg-[#573FD1] px-6 py-2 text-sm font-semibold text-white transition hover:bg-[#4730b8]"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};

export default GrantPermissionModal;
