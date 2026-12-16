import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import easyCareLogoFull from "@hmo/assets/icon/Frame 121.svg";
import hospitalLogo from "@hmo/assets/icon/Frame 5.svg";
import ChevronToggle from "./ChevronToggle";
import EasyCareMark from "@administrative/layouts/components/EasyCareMark";
import { useSidebar } from "../hooks/useSidebar";
import {
  MAIN_MENU,
  STAFF_MANAGEMENT,
  PERFORM_ACTION,
  REPORTS,
  type NavItem,
} from "../config/adminNavItems";

type SidebarProp = NavItem & {
  active?: boolean;
  isCollapsed: boolean;
};

type MenuSection = "mainMenu" | "staffManagement" | "action" | "reports";

export default function Sidebar() {
  const location = useLocation();
  const { width, isDragging, isCollapsed, startResizing, toggleCollapse } =
    useSidebar();

  const [openMenus, setOpenMenus] = useState({
    mainMenu: true,
    staffManagement: true,
    action: false,
    reports: false,
  });

  const roleLabel = "Administrative";

  const toggleMenu = (menuName: MenuSection) => {
    if (isCollapsed) return;
    setOpenMenus((prev) => ({ ...prev, [menuName]: !prev[menuName] }));
  };

  const isNavActive = (path: string) => {
    if (path === "/administrative") {
      return (
        location.pathname === "/administrative" ||
        location.pathname === "/administrative/dashboard" ||
        location.pathname === "/administrative/notifications" ||
        location.pathname === "/administrative/active-staffs"
      );
    }
    return (
      location.pathname === path || location.pathname.startsWith(`${path}/`)
    );
  };

  useEffect(() => {
    const staffPaths = [
      "/administrative/all-staffs",
      "/administrative/attendance",
      "/administrative/help-desk",
      "/administrative/departments",
      "/administrative/permissions",
    ];
    if (staffPaths.some((p) => location.pathname.startsWith(p))) {
      setOpenMenus((prev) => ({ ...prev, staffManagement: true }));
    }

    const actionPaths = [
      "/administrative/setup-services",
      "/administrative/set-reminder",
    ];
    if (actionPaths.some((p) => location.pathname.startsWith(p))) {
      setOpenMenus((prev) => ({ ...prev, action: true }));
    }

    const reportPaths = [
      "/administrative/ante-natal-logs",
      "/administrative/child-birth-logs",
      "/administrative/post-natal-logs",
      "/administrative/family-planning-logs",
      "/administrative/immunization-logs",
      "/administrative/doctor-logs",
      "/administrative/report-writing-logs",
      "/administrative/requisition-logs",
      "/administrative/registration-logs",
      "/administrative/ins-registration-logs",
      "/administrative/visitation-logs",
      "/administrative/admission-logs",
      "/administrative/discharge-logs",
      "/administrative/investigations-logs",
      "/administrative/dispensed-med-logs",
      "/administrative/purchase-logs",
      "/administrative/inventory",
      "/administrative/main-store-logs",
      "/administrative/request-logs",
      "/administrative/return-logs",
    ];
    if (reportPaths.some((p) => location.pathname.startsWith(p))) {
      setOpenMenus((prev) => ({ ...prev, reports: true }));
    }
  }, [location.pathname]);

  const NavItem = ({
    icon: Icon,
    label,
    link,
    active,
    isCollapsed: collapsed,
  }: SidebarProp) => {
    const content = (
      <div
        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all duration-200 group ${
          active
            ? "bg-indigo-50 text-[#573FD1] border border-[#573FD1]/20"
            : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
        } ${collapsed ? "justify-center" : "justify-start"}`}
        title={collapsed ? label : undefined}
      >
        <Icon
          className={`w-5 h-5 shrink-0 transition-colors ${
            active
              ? "text-[#573FD1]"
              : "text-gray-500 group-hover:text-gray-700"
          }`}
          strokeWidth={active ? 2.5 : 2}
        />
        {!collapsed && (
          <span
            className={`text-sm font-medium truncate ${
              active ? "text-[#573FD1]" : ""
            }`}
          >
            {label}
          </span>
        )}
      </div>
    );

    return <Link to={link}>{content}</Link>;
  };

  const renderSection = (
    title: string,
    menuKey: MenuSection,
    items: NavItem[],
  ) => (
    <div>
      {!isCollapsed && (
        <div className="flex justify-between items-center px-2 mb-2">
          <h1 className="font-semibold text-gray-400 text-xs tracking-wider uppercase">
            {title}
          </h1>
          <button
            type="button"
            onClick={() => toggleMenu(menuKey)}
            className="p-1 hover:bg-gray-50 rounded"
          >
            <ChevronToggle isOpen={openMenus[menuKey]} />
          </button>
        </div>
      )}
      {(openMenus[menuKey] || isCollapsed) && (
        <div className="space-y-1">
          {items.map((m) => (
            <NavItem
              key={m.label}
              {...m}
              isCollapsed={isCollapsed}
              active={isNavActive(m.link)}
            />
          ))}
        </div>
      )}
    </div>
  );

  return (
    <aside
      style={{ width: `${width}px` }}
      className={`relative flex h-full min-h-0 flex-col shrink-0 border-r border-gray-200 bg-white ${
        !isDragging && "transition-[width] duration-300 ease-in-out"
      }`}
    >
      {/* Drag handle */}
      <div
        role="presentation"
        onMouseDown={startResizing}
        className="absolute top-0 right-0 w-1.5 h-full cursor-col-resize hover:bg-[#573FD1]/40 active:bg-[#573FD1] transition-colors z-50"
      />

      {/* Logo */}
      <div
        className={`px-4 pt-6 pb-4 flex items-center justify-between ${
          isCollapsed && "flex-col gap-4"
        }`}
      >
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="flex min-w-0 items-center gap-2 overflow-hidden rounded-md transition hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-[#573FD1]/30"
          aria-label="Reload page"
          title="Reload page"
        >
          {isCollapsed ? (
            <EasyCareMark className="h-8 w-8 shrink-0" />
          ) : (
            <img
              className="h-8 w-auto max-w-[140px] shrink-0 object-contain object-left"
              src={easyCareLogoFull}
              alt="EasyCare"
            />
          )}
        </button>

        <button
          type="button"
          onClick={toggleCollapse}
          className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500 shrink-0"
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? (
            <PanelLeftOpen size={20} />
          ) : (
            <PanelLeftClose size={20} />
          )}
        </button>
      </div>

      <div className="px-4 mb-4">
        <div className="w-full border-b border-gray-200" />
      </div>

      {/* Hospital / role badge */}
      <div className="px-4 mb-4">
        <div
          className={`bg-[#FAFAFA] border border-gray-200 rounded-xl p-2.5 flex items-center gap-3 ${
            isCollapsed && "justify-center"
          }`}
        >
          <div className="w-10 h-10 shrink-0 rounded-lg bg-white border border-gray-100 flex items-center justify-center shadow-sm p-1">
            <img
              src={hospitalLogo}
              alt="St James Hospital"
              className="w-full h-full object-contain"
            />
          </div>
          {!isCollapsed && (
            <div className="overflow-hidden min-w-0">
              <div className="text-sm font-semibold text-gray-900 truncate">
                St James Hospital
              </div>
              <div className="text-[11px] text-gray-500 font-medium truncate">
                {roleLabel}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="px-4 mb-4">
        <div className="w-full border-b border-gray-200" />
      </div>

      {/* Nav */}
      <nav className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto hide-scrollbar px-3 pb-6 space-y-6">
        {renderSection("Main Menu", "mainMenu", MAIN_MENU)}
        {renderSection("Staff Management", "staffManagement", STAFF_MANAGEMENT)}
        {renderSection("Perform Action", "action", PERFORM_ACTION)}
        {renderSection("Reports", "reports", REPORTS)}
      </nav>
    </aside>
  );
}
