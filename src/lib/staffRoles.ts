import type { StaffOptions, StaffRoleOption } from "@/api/staff";

const departmentCode = (options: StaffOptions, departmentId: number | null) =>
  options.departments.find(({ id }) => id === departmentId)?.code ?? null;

export const accessRoles = (options: StaffOptions) => options.roles.filter(({ type }) => type === "access");

export function departmentTitles(options: StaffOptions, departmentId: number | null): StaffRoleOption[] {
  const code = departmentCode(options, departmentId);
  return code === null ? [] : options.roles.filter(({ type, department }) => type === "title" && department === code);
}

/** Departments that have job titles; older departments without any stay available when editing existing staff. */
export const titledDepartments = (options: StaffOptions) =>
  options.departments.filter(({ id }) => departmentTitles(options, id).length > 0);

export const heldTitle = (options: StaffOptions, codes: readonly string[]) =>
  options.roles.find(({ type, code }) => type === "title" && codes.includes(code)) ?? null;

export function accessLabel(roles: readonly StaffRoleOption[], role: StaffRoleOption): string {
  if (role.access === null) return "No access yet";
  return (roles.find(({ code }) => code === role.access)?.title ?? role.access) + " access";
}

/** Swap the job title together with the access it brought. Access the person holds for other reasons is kept. */
export function changeTitle(options: StaffOptions, codes: readonly string[], next: string): string[] {
  const old = options.roles.filter(({ type, code }) => type === "title" && codes.includes(code));
  const removed = new Set(old.flatMap(({ code, access }) => access ? [code, access] : [code]));
  const title = options.roles.find(({ type, code }) => type === "title" && code === next);
  const kept = codes.filter((code) => !removed.has(code));
  return title ? [...new Set([...kept, title.code, ...(title.access ? [title.access] : [])])] : kept;
}
