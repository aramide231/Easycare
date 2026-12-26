import DepartmentDropdown from "./DepartmentDropdown";
import RoleDropdown from "./RoleDropdown";
import type { StaffOptions } from "@/api/staff";
import { accessLabel, departmentTitles, titledDepartments } from "@/lib/staffRoles";

export type DepartmentRoleData = {
  departmentId: string;
  role: string;
};

type Props = {
  formData: DepartmentRoleData;
  options: StaffOptions;
  onDepartmentChange: (id: string) => void;
  onRoleChange: (role: string) => void;
};

export default function DepartmentRoleStep({
  formData,
  options,
  onDepartmentChange,
  onRoleChange,
}: Props) {
  const departments = [{ id: "", label: "Unassigned" }, ...titledDepartments(options).map(({ id, name }) => ({ id: String(id), label: name }))];
  const roles = departmentTitles(options, Number(formData.departmentId) || null).filter(({ assignable }) => assignable);
  const labels = new Map(roles.map(({ code, title }) => [code, title]));
  const selected = roles.find(({ code }) => code === formData.role);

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
            departments={departments}
            value={formData.departmentId}
            onChange={onDepartmentChange}
          />
        </div>

        {/* Role */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-gray-900">Role</label>
          <RoleDropdown
            roles={["", ...labels.keys()]}
            value={formData.role}
            onChange={onRoleChange}
            disabled={!formData.departmentId}
            getLabel={(code) => labels.get(code) ?? "No role"}
          />
          {formData.departmentId && <p role="status" className="text-xs text-gray-600">
            {selected?.access
              ? <>Gives: <strong>{accessLabel(options.roles, selected)}</strong></>
              : <><strong>No access yet.</strong> They can sign in but cannot open any module until access is added.</>}
          </p>}
        </div>
      </div>
    </div>
  );
}
