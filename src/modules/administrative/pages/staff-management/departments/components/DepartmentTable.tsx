import type { DepartmentRecord } from "../data/mockDepartmentRecords";

type SavedDepartment = Pick<DepartmentRecord, "id" | "department" | "date" | "time"> & { code: string };

type Props = {
  records: (DepartmentRecord | SavedDepartment)[];
  saved?: boolean;
  currentPage: number;
  pageSize: number;
  tableRef: React.RefObject<HTMLTableElement>;
};

const DepartmentTable = ({
  records,
  saved = false,
  currentPage,
  pageSize,
  tableRef,
}: Props) => {
  return (
    <table ref={tableRef} className="min-w-full text-sm">
      {/* Column headers — uppercase, muted gray, small tracking */}
      <thead>
        <tr className="border-b border-gray-100">
          <th className="whitespace-nowrap px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-gray-400">
            S/N
          </th>
          <th className="whitespace-nowrap px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-gray-400">
            DEPARTMENT
          </th>
          <th className="whitespace-nowrap px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-gray-400">
            {saved ? "CREATED" : "DATE | TIME"}
          </th>
          {saved ? <th className="whitespace-nowrap px-4 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-gray-400">CODE</th> : <>
          <th className="whitespace-nowrap px-4 py-3 text-center text-[11px] font-medium uppercase tracking-wider text-gray-400">
            MALE
          </th>
          <th className="whitespace-nowrap px-4 py-3 text-center text-[11px] font-medium uppercase tracking-wider text-gray-400">
            FEMALE
          </th>
          <th className="whitespace-nowrap px-4 py-3 text-center text-[11px] font-medium uppercase tracking-wider text-gray-400">
            TOTAL
          </th>
          </>}
        </tr>
      </thead>

      <tbody>
        {records.length === 0 ? (
          <tr>
            <td colSpan={saved ? 4 : 6} className="py-10 text-center text-sm text-gray-400">
              No departments found
            </td>
          </tr>
        ) : (
          records.map((record, index) => {
            const serialNumber = (currentPage - 1) * pageSize + index + 1;
            const isFirstRow = index === 0;

            return (
              <tr
                key={record.id}
                className={`border-b border-gray-100 last:border-0 transition-colors hover:bg-gray-50/60 ${
                  isFirstRow ? "bg-gray-50/40" : "bg-white"
                }`}
              >
                {/* S/N */}
                <td className="whitespace-nowrap px-4 py-3.5 text-sm text-gray-500">
                  {serialNumber}
                </td>

                {/* DEPARTMENT */}
                <td className="whitespace-nowrap px-4 py-3.5 text-sm font-medium text-gray-700">
                  {record.department}
                </td>

                {/* DATE | TIME */}
                <td className="px-4 py-3.5">
                  <p className="whitespace-nowrap text-sm text-gray-700">
                    {record.date}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-400">{record.time}</p>
                </td>

                {"code" in record ? <td className="whitespace-nowrap px-4 py-3.5 text-sm text-gray-600">{record.code}</td> : <>
                {/* MALE */}
                <td className="whitespace-nowrap px-4 py-3.5 text-center text-sm text-gray-600">
                  {record.male}
                </td>

                {/* FEMALE */}
                <td className="whitespace-nowrap px-4 py-3.5 text-center text-sm text-gray-600">
                  {record.female}
                </td>

                {/* TOTAL */}
                <td className="whitespace-nowrap px-4 py-3.5 text-center text-sm font-medium text-gray-700">
                  {record.total}
                </td>
                </>}
              </tr>
            );
          })
        )}
      </tbody>
    </table>
  );
};

export default DepartmentTable;
