import { useState } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";
import TablePagination from "@administrative/shared/components/TablePagination";
import { useAccountDeletions } from "../hooks/usePermissions";
import type { AccountDeletionRecord } from "../data/mockPermissionRecords";
import AccountDeletionActionMenu from "./AccountDeletionActionMenu";

type Props = {
  onBlockAccount: (record: AccountDeletionRecord) => void;
  onDeleteAccount: (record: AccountDeletionRecord) => void;
};

const AccountDeletionTable = ({ onBlockAccount, onDeleteAccount }: Props) => {
  const {
    currentPage,
    totalPages,
    pageSize,
    paginatedRecords,
    setCurrentPage,
  } = useAccountDeletions();
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="rounded-xl border border-gray-300 bg-white px-6 py-4">
      {/* Purple Tab Label */}
      <div className="flex justify-between">
        <h1 className="rounded-l rounded-tr-lg text-xs font-semibold uppercase tracking-wide text-white bg-[#573FD1] pl-4 pr-20 py-1">
          ACCOUNT DELETION REQUEST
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
      <div className="border border-[#573FD1] w-full" />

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
                  NAME
                </th>
                <th className="px-4 py-3 text-xs font-medium uppercase tracking-wide text-gray-500">
                  DEPARTMENT
                </th>
                <th className="px-4 py-3 text-xs font-medium uppercase tracking-wide text-gray-500">
                  ROLE
                </th>
                <th className="px-4 py-3 text-xs font-medium uppercase tracking-wide text-gray-500">
                  REQ DATE
                </th>
                <th className="px-4 py-3 text-xs font-medium uppercase tracking-wide text-gray-500">
                  DELETE REQUEST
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
                    No deletion requests found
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
                      <td className="px-4 py-4">
                        <div className="flex flex-col">
                          <span className="font-medium text-gray-900">
                            {record.name}
                          </span>
                          <span className="text-xs text-gray-500">
                            {record.phoneNumber}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-gray-700">
                        {record.department}
                      </td>
                      <td className="px-4 py-4 text-gray-700">{record.role}</td>
                      <td className="px-4 py-4 text-gray-700">
                        {record.reqDate}
                      </td>
                      <td className="px-4 py-4 text-gray-700">
                        {record.deleteRequest}
                      </td>
                      <td className="px-4 py-4">
                        <AccountDeletionActionMenu
                          record={record}
                          onBlockAccount={onBlockAccount}
                          onDeleteAccount={onDeleteAccount}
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

export default AccountDeletionTable;
