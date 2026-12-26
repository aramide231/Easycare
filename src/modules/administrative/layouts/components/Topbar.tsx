import { Link, useLocation } from "react-router-dom";
import { ChevronRight, Menu } from "lucide-react";
import AppGridMenu from "@/components/header/AppGridMenu";
import HeaderPatientSearch from "@/components/header/HeaderPatientSearch";
import ProfileMenu from "@/components/header/ProfileMenu";
import { IS_DEMO } from "@/config/dataSource";
import { useAuth } from "@/context/AuthContext";
import { isModuleAllowed } from "@/lib/authRoutes";
import Clock from "./Clock";
import { adminBreadcrumb } from "../config/adminNavItems";

const hideSearchOn = new Set(["/administrative/set-reminder"]);

const Topbar = ({ onOpenMenu }: { onOpenMenu: () => void }) => {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const crumb = adminBreadcrumb(pathname);
  const showSearch = !hideSearchOn.has(pathname) && (IS_DEMO || !!user?.permissions?.includes("patients.view"));
  const canOpenDashboard = isModuleAllowed("/administrative", user?.roles ?? [], user?.permissions ?? [], IS_DEMO);

  return (
    <header className="w-full shrink-0 border-b border-gray-200 bg-white">
      <div className="flex min-h-[72px] items-center gap-3 px-4 py-3 md:gap-6 md:px-6">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open menu"
          className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 md:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden />
        </button>
        {crumb && (
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
            {(crumb.section || canOpenDashboard) && (
              <span className="hidden shrink-0 items-center gap-1.5 text-gray-500 sm:flex">
                {crumb.section ?? <Link to="/administrative" className="hover:text-[#573FD1]">Dashboard</Link>}
                <ChevronRight className="h-4 w-4 text-gray-400" aria-hidden />
              </span>
            )}
            <span aria-current="page" className="truncate font-medium text-gray-900">{crumb.page}</span>
          </nav>
        )}
        {showSearch && (
          <div className="hidden min-w-0 max-w-md flex-1 lg:block">
            <HeaderPatientSearch />
          </div>
        )}
        <div className="ml-auto flex shrink-0 items-center gap-3 md:gap-5">
          <div className="hidden xl:block"><Clock /></div>
          <div className="hidden sm:block"><AppGridMenu /></div>
          <ProfileMenu />
        </div>
      </div>
    </header>
  );
};

export default Topbar;
