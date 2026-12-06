import DepartmentDropdown from "./DepartmentDropdown";
import RoleDropdown from "./RoleDropdown";
import { DEPARTMENTS, DEPARTMENT_ROLES } from "../data/departmentRoles";

export type DepartmentRoleData = {
  departmentId: string;
  role: string;
};

type Props = {
  formData: DepartmentRoleData;
  onDepartmentChange: (id: string) => void;
  onRoleChange: (role: string) => void;
};

export default function DepartmentRoleStep({
  formData,
  onDepartmentChange,
  onRoleChange,
}: Props) {
  const roles = formData.departmentId
    ? (DEPARTMENT_ROLES[formData.departmentId] ?? [])
    : [];

  const roleDisabled = !formData.departmentId;

  return (
    <div className="flex flex-col gap-6">
      {/* Step label — left-aligned, same pattern as Step 1 */}
      <div>
        <p className="text-sm text-[#A5A5A5]">Step 2</p>
        <h2 className="font-semibold text-gray-900">Department &amp; Role</h2>
      </div>

      {/* 2-column grid: Department | Role */}
      <div className="grid grid-cols-1 gap-x-10 gap-y-5 sm:grid-cols-2">
        {/* Department */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-gray-900">
            Department
          </label>
          <DepartmentDropdown
            departments={DEPARTMENTS}
            value={formData.departmentId}
            onChange={onDepartmentChange}
          />
        </div>

        {/* Role */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-gray-900">Role</label>
          <RoleDropdown
            roles={roles}
            value={formData.role}
            onChange={onRoleChange}
            disabled={roleDisabled}
          />
        </div>
      </div>
    </div>
  );
}
