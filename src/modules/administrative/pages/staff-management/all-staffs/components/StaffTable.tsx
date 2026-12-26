import type { StaffRecord } from "../data/mockStaffRecords";
import { AccountStatus, adminRowAction } from "@/components/admin/adminUi";
import StaffActionMenu from "./StaffActionMenu";

type Props = {
  /** `active` is known for saved accounts only; demo records show a phone number instead. */
  records: (StaffRecord & { active?: boolean })[];
  saved?: boolean;
  currentPage: number;
  pageSize: number;
  tableRef: React.RefObject<HTMLTableElement>;
  onEdit?: (staff: StaffRecord) => void;
  onDetails: (staff: StaffRecord) => void;
  onDelete?: (staff: StaffRecord) => void;
};

const StaffTable = ({
  records,
  saved = false,
  currentPage,
  pageSize,
  tableRef,
  onEdit,
  onDetails,
  onDelete,
}: Props) => {
  return (
    <div className="overflow-x-auto">
      <table
        ref={tableRef}
        className="w-full border-collapse text-left text-sm"
      >
        <thead>
          <tr className="border-b border-[#D4D4D4]">
            <th className="px-4 py-3 text-xs font-medium uppercase tracking-wide text-gray-500">
              S/N
            </th>
            <th className="px-4 py-3 text-xs font-medium uppercase tracking-wide text-gray-500">
              D/P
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
              {saved ? "STATUS" : "TEL"}
            </th>
            <th className="px-4 py-3 text-xs font-medium uppercase tracking-wide text-gray-500">
              EMAIL
            </th>
            <th className="px-4 py-3 text-xs font-medium uppercase tracking-wide text-gray-500">
              ACTION
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {records.length === 0 ? (
            <tr>
              <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
                No staff found
              </td>
            </tr>
          ) : (
            records.map((record, index) => {
              const serialNumber = (currentPage - 1) * pageSize + index + 1;
              return (
                <tr
                  key={record.id}
                  className="transition hover:bg-gray-50"
                >
                  <td className="px-4 py-3 text-gray-700">
                    {serialNumber}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-gray-200">
                      {record.dp && <img
                        src={record.dp}
                        alt={record.name}
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = "none";
                          if (target.nextElementSibling) {
                            (target.nextElementSibling as HTMLElement).style.display = "flex";
                          }
                        }}
                      />}
                      <div
                        className={`${record.dp ? "hidden" : "flex"} h-full w-full items-center justify-center bg-[#573FD1] text-sm font-semibold text-white`}
                      >
                        {record.name.charAt(0).toUpperCase()}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {record.name}
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {record.department}
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {record.role}
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {saved ? <AccountStatus active={record.active ?? false} /> : record.tel}
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    {record.email}
                  </td>
                  <td className="px-4 py-3">
                    {saved ? (
                      <button type="button" className={adminRowAction} aria-label={"View " + record.name} onClick={() => onDetails(record)}>View</button>
                    ) : (
                      <StaffActionMenu
                        staff={record}
                        onEdit={onEdit}
                        onDetails={onDetails}
                        onDelete={onDelete}
                      />
                    )}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};

export default StaffTable;
