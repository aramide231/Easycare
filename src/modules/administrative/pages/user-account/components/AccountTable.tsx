import type { AccountRecord } from "../data/mockAccountRecords";

type Props = {
  records: AccountRecord[];
  currentPage: number;
  pageSize: number;
  tableRef: React.RefObject<HTMLTableElement>;
};

export default function AccountTable({
  records,
  currentPage,
  pageSize,
  tableRef,
}: Props) {
  return (
    <div className="overflow-x-auto">
      <table
        ref={tableRef}
        className="w-full border-collapse text-left text-sm"
      >
        {/* Head */}
        <thead>
          <tr className="border-b border-[#D4D4D4]">
            {[
              "S/N",
              "DATE | TIME",
              "NAME",
              "EMAIL",
              "GENDER",
              "DEPT / ROLE",
              "STATE / COUNTRY",
              "PHONE",
              "USERNAME",
            ].map((col) => (
              <th
                key={col}
                className="whitespace-nowrap px-4 py-3 text-xs font-medium uppercase tracking-wide text-gray-500"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>

        {/* Body */}
        <tbody className="divide-y divide-gray-100">
          {records.length === 0 ? (
            <tr>
              <td
                colSpan={9}
                className="px-4 py-10 text-center text-sm text-gray-400"
              >
                No accounts found
              </td>
            </tr>
          ) : (
            records.map((record, index) => {
              const serialNumber = (currentPage - 1) * pageSize + index + 1;
              const isFirstRow = serialNumber === 1;

              return (
                <tr
                  key={record.id}
                  className={`transition hover:bg-gray-50 ${
                    isFirstRow ? "bg-gray-100" : "bg-white"
                  }`}
                >
                  {/* S/N */}
                  <td className="px-4 py-3 text-gray-700">{serialNumber}</td>

                  {/* DATE | TIME */}
                  <td className="whitespace-nowrap px-4 py-3">
                    <p className="font-medium text-gray-900">{record.date}</p>
                    <p className="text-xs text-[#A5A5A5]">{record.time}</p>
                  </td>

                  {/* NAME */}
                  <td className="whitespace-nowrap px-4 py-3">
                    <p className="font-medium text-gray-900">
                      {record.surname}
                    </p>
                    <p className="text-xs text-[#A5A5A5]">{record.firstName}</p>
                  </td>

                  {/* EMAIL */}
                  <td className="px-4 py-3 text-gray-700">{record.email}</td>

                  {/* GENDER */}
                  <td className="px-4 py-3 text-gray-700">{record.gender}</td>

                  {/* DEPT / ROLE */}
                  <td className="whitespace-nowrap px-4 py-3">
                    <p className="font-medium text-gray-900">
                      {record.department}
                    </p>
                    <p className="text-xs text-[#A5A5A5]">{record.role}</p>
                  </td>

                  {/* STATE / COUNTRY */}
                  <td className="whitespace-nowrap px-4 py-3">
                    <p className="font-medium text-gray-900">{record.state}</p>
                    <p className="text-xs text-[#A5A5A5]">{record.country}</p>
                  </td>

                  {/* PHONE */}
                  <td className="whitespace-nowrap px-4 py-3 text-gray-700">
                    {record.phone}
                  </td>

                  {/* USERNAME */}
                  <td className="px-4 py-3 text-gray-700">{record.username}</td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
