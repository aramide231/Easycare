import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { LayoutGrid, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import easyCareLogoFull from "@hmo/assets/icon/Frame 121.svg";
import hospitalLogo from "@hmo/assets/icon/Frame 5.svg";
import { IS_DEMO } from "@/config/dataSource";
import { useAuth } from "@/context/AuthContext";
import { getRoleHomePath, isModuleAllowed } from "@/lib/authRoutes";
import EasyCareMark from "@administrative/layouts/components/EasyCareMark";
import ChevronToggle from "./ChevronToggle";
import { useSidebar } from "../hooks/useSidebar";
import { NAV_SECTIONS, isNavActive, type NavItem } from "../config/adminNavItems";

function SidebarLink({ icon: Icon, label, link, active, collapsed, onNavigate }: NavItem & {
  active: boolean;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link
      to={link}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      aria-label={collapsed ? label : undefined}
      title={collapsed ? label : undefined}
      className={`group flex items-center gap-3 rounded-lg border px-3 py-2.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#573FD1] ${
        active
          ? "border-[#573FD1]/20 bg-indigo-50 text-[#573FD1]"
          : "border-transparent text-gray-600 hover:bg-gray-100 hover:text-gray-900"
      } ${collapsed ? "justify-center" : "justify-start"}`}
    >
      <Icon
        className={`h-5 w-5 shrink-0 ${active ? "text-[#573FD1]" : "text-gray-500 group-hover:text-gray-700"}`}
        strokeWidth={active ? 2.5 : 2}
      />
      {!collapsed && <span className="truncate text-sm font-medium">{label}</span>}
    </Link>
  );
}

/** Pass `onClose` when the sidebar is shown as the small-screen drawer. */
export default function Sidebar({ onClose }: { onClose?: () => void }) {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const { width, isDragging, isCollapsed, startResizing, toggleCollapse } = useSidebar();
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const drawer = onClose !== undefined;
  const collapsed = !drawer && isCollapsed;

  // Only list pages this account can open; a section with nothing to open is left out.
  const sections = NAV_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter(({ link }) => isModuleAllowed(link, user?.roles ?? [], user?.permissions ?? [], IS_DEMO)),
  })).filter(({ items }) => items.length > 0);
  const home = isModuleAllowed("/administrative", user?.roles ?? [], user?.permissions ?? [], IS_DEMO)
    ? "/administrative" : getRoleHomePath(user?.userRole ?? "");

  return (
    <div
      style={{ width: drawer ? "100%" : `${width}px` }}
      className={`relative flex h-full min-h-0 shrink-0 flex-col border-r border-gray-200 bg-white ${
        !isDragging && "transition-[width] duration-300 ease-in-out"
      }`}
    >
      {!drawer && (
        <div
          role="presentation"
          onMouseDown={startResizing}
          className="absolute right-0 top-0 z-10 h-full w-1.5 cursor-col-resize transition-colors hover:bg-[#573FD1]/40 active:bg-[#573FD1]"
        />
      )}

      <div className={`flex items-center justify-between px-4 pb-4 pt-6 ${collapsed && "flex-col gap-4"}`}>
        <Link
          to={home}
          onClick={onClose}
          className="flex min-w-0 items-center overflow-hidden rounded-md transition hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#573FD1]"
          aria-label="EasyCare dashboard"
        >
          {collapsed ? (
            <EasyCareMark className="h-8 w-8 shrink-0" />
          ) : (
            <img className="h-8 w-auto max-w-[140px] shrink-0 object-contain object-left" src={easyCareLogoFull} alt="EasyCare" />
          )}
        </Link>
        <button
          type="button"
          onClick={drawer ? onClose : toggleCollapse}
          className="shrink-0 rounded-md p-1.5 text-gray-500 hover:bg-gray-100"
          aria-label={drawer ? "Close menu" : collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {drawer ? <X size={20} /> : collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
        </button>
      </div>

      <div className="mx-4 mb-4 border-y border-gray-200 py-4">
        <div className={`flex items-center gap-3 rounded-xl border border-gray-200 bg-[#FAFAFA] p-2.5 ${collapsed && "justify-center"}`}>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-gray-100 bg-white p-1 shadow-sm">
            <img src={hospitalLogo} alt="St James Hospital" className="h-full w-full object-contain" />
          </div>
          {!collapsed && (
            <div className="min-w-0 overflow-hidden">
              <div className="truncate text-sm font-semibold text-gray-900">St James Hospital</div>
              <div className="truncate text-[11px] font-medium text-gray-500">Administrative</div>
            </div>
          )}
        </div>
      </div>

      <nav aria-label="Administration" className="hide-scrollbar min-h-0 flex-1 space-y-5 overflow-y-auto overflow-x-hidden px-3 pb-6">
        {sections.map(({ title, items, open }) => {
          const expanded = collapsed || (toggled[title] ?? (open || items.some(({ link }) => isNavActive(link, pathname))));
          return (
            <div key={title}>
              {!collapsed && (
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setToggled((old) => ({ ...old, [title]: !expanded }))}
                  className="mb-1 flex w-full items-center justify-between rounded px-2 py-1 text-xs font-semibold uppercase tracking-wider text-gray-500 hover:bg-gray-50"
                >
                  {title}
                  <ChevronToggle isOpen={expanded} />
                </button>
              )}
              {expanded && (
                <div className="space-y-1">
                  {items.map((item) => (
                    <SidebarLink key={item.link} {...item} collapsed={collapsed} active={isNavActive(item.link, pathname)} onNavigate={onClose} />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>
      {!IS_DEMO && (
        <div className="border-t border-gray-200 px-3 py-3">
          <SidebarLink icon={LayoutGrid} label="All Modules" link="/modules" active={false} collapsed={collapsed} onNavigate={onClose} />
        </div>
      )}
    </div>
  );
}
