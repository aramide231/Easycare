import { useState } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";
import TablePagination from "@administrative/shared/components/TablePagination";
import { useRolePermissions } from "../hooks/usePermissions";
import type { RolePermissionRecord } from "../data/mockPermissionRecords";
import RolePermissionActionMenu from "./RolePermissionActionMenu";

type Props = {
  onPermission: (record: RolePermissionRecord) => void;
};

const RolesPermissionTable = ({ onPermission }: Props) => {
  const {
    currentPage,
    totalPages,
    pageSize,
    paginatedRecords,
    setCurrentPage,
  } = useRolePermissions();
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="rounded-lg border border-gray-300 bg-white px-6 py-4 mt-6">
      {/* Purple Tab Label */}
      <div className="flex justify-between">
        <h1 className="rounded-l rounded-tr-xl text-xs font-semibold uppercase tracking-wide text-white bg-[#573FD1] pl-4 pr-20 py-1">
          ROLES & PERMISSION
        </h1>
        <button
          type="button"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="text-gray-400 transition hover:text-gray-600"
          aria-label="Toggle"
        >
          {isCollapsed ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
        </button>
      </div>
      <div className="border border-[#573FD1] w-full mb-4" />

      {/* Table - Collapsible */}
      {!isCollapsed && (
        <div className="overflow-x-auto pb-6">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="px-4 py-3 text-xs font-medium uppercase tracking-wide text-gray-500">
                  S/N
                </th>
                <th className="px-4 py-3 text-xs font-medium uppercase tracking-wide text-gray-500">
                  STAFF NAME
                </th>
                <th className="px-4 py-3 text-xs font-medium uppercase tracking-wide text-gray-500">
                  DEPARTMENT
                </th>
                <th className="px-4 py-3 text-xs font-medium uppercase tracking-wide text-gray-500">
                  ROLE
                </th>
                <th className="px-4 py-3 text-xs font-medium uppercase tracking-wide text-gray-500">
                  TEL
                </th>
                <th className="px-4 py-3 text-xs font-medium uppercase tracking-wide text-gray-500">
                  EMAIL
                </th>
                <th className="px-4 py-3 text-xs font-medium uppercase tracking-wide text-gray-500">
                  ACTION
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {paginatedRecords.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-gray-500"
                  >
                    No records found
                  </td>
                </tr>
              ) : (
                paginatedRecords.map((record, index) => {
                  const serialNumber = (currentPage - 1) * pageSize + index + 1;
                  return (
                    <tr
                      key={record.id}
                      className="transition hover:bg-gray-100"
                    >
                      <td className="px-4 py-4 text-gray-700">
                        {serialNumber}
                      </td>
                      <td className="px-4 py-4 font-medium text-gray-900">
                        {record.staffName}
                      </td>
                      <td className="px-4 py-4 text-gray-700">
                        {record.department}
                      </td>
                      <td className="px-4 py-4 text-gray-700">{record.role}</td>
                      <td className="px-4 py-4 text-gray-700">{record.tel}</td>
                      <td className="px-4 py-4 text-gray-700">
                        {record.email}
                      </td>
                      <td className="px-4 py-4">
                        <RolePermissionActionMenu
                          record={record}
                          onPermission={onPermission}
                        />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>

          {/* Pagination */}
          <TablePagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            className="mt-6"
          />
        </div>
      )}
    </div>
  );
};

export default RolesPermissionTable;
