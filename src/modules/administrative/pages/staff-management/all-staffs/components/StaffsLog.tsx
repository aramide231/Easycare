import { useRef, useState } from "react";
import ExportButton from "@/constant/ExportButton";
import TablePagination from "@administrative/shared/components/TablePagination";
import { useStaffs } from "../hooks/useStaffs";
import StaffDateFilter from "./StaffDateFilter";
import StaffSearchBar from "./StaffSearchBar";
import StaffTable from "./StaffTable";
import EditStaffModal from "./EditStaffModal";
import type { StaffRecord } from "../data/mockStaffRecords";

// ─── Component ────────────────────────────────────────────────────────────────

const StaffsLog = () => {
  const tableRef = useRef<HTMLTableElement>(null);
  const [selectedStaff, setSelectedStaff] = useState<StaffRecord | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const {
    searchTerm,
    dateRange,
    currentPage,
    totalPages,
    pageSize,
    paginatedRecords,
    handleSearchChange,
    handleDateRangeChange,
    setCurrentPage,
  } = useStaffs();

  // Action handlers
  const handleEdit = (staff: StaffRecord) => {
    setSelectedStaff(staff);
    setIsEditModalOpen(true);
  };

  const handleDetails = (staff: StaffRecord) => {
    console.log("View details:", staff);
    // TODO: Implement details view
  };

  const handleDelete = (staff: StaffRecord) => {
    console.log("Delete staff:", staff);
    // TODO: Implement delete functionality
  };

  const handleUpdateStaff = (staff: StaffRecord) => {
    console.log("Staff updated:", staff);
    // TODO: Implement staff update logic
  };

  return (
    <div className="rounded-[15px] border border-[#D4D4D4] bg-white p-6 shadow-sm">
      {/* Header */}
      <div className="mb-5 flex flex-col gap-3 border-b border-[#D4D4D4] pb-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Title + Search */}
        <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <h2 className="shrink-0 text-lg font-semibold text-gray-900">
            Staffs List
          </h2>
          <StaffSearchBar
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search with recipient name or phone number"
          />
        </div>

        {/* Right controls */}
        <div className="flex shrink-0 items-center gap-2">
          <StaffDateFilter value={dateRange} onChange={handleDateRangeChange} />
          <ExportButton reportTitle="All Staffs Report" tableRef={tableRef} />
        </div>
      </div>

      {/* Table */}
      <StaffTable
        records={paginatedRecords}
        currentPage={currentPage}
        pageSize={pageSize}
        tableRef={tableRef}
        onEdit={handleEdit}
        onDetails={handleDetails}
        onDelete={handleDelete}
      />

      {/* Pagination */}
      <TablePagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        className="mt-4"
      />

      {/* Edit Modal */}
      <EditStaffModal
        staff={selectedStaff}
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onUpdate={handleUpdateStaff}
      />
    </div>
  );
};

export default StaffsLog;
