import { Suspense, useState } from "react";
import { Outlet } from "react-router-dom";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Dialog, DialogOverlay, DialogPortal } from "@/components/ui/dialog";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";

function AdminPageLoader() {
  return (
    <div role="status" className="flex min-h-[40vh] items-center justify-center">
      <p className="animate-pulse text-lg font-semibold text-[#573FD1]">
        Loading...
      </p>
    </div>
  );
}

const AdministrativeLayout = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="flex h-screen w-full overflow-hidden bg-gray-50/30">
      <aside className="hidden h-screen shrink-0 flex-col overflow-hidden md:flex">
        <Sidebar />
      </aside>
      <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
        <DialogPortal>
          <DialogOverlay className="md:hidden" />
          <DialogPrimitive.Content
            aria-describedby={undefined}
            className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-white shadow-xl focus:outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-left md:hidden"
          >
            <DialogPrimitive.Title className="sr-only">Administration menu</DialogPrimitive.Title>
            <Sidebar onClose={() => setMenuOpen(false)} />
          </DialogPrimitive.Content>
        </DialogPortal>
      </Dialog>

      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Topbar onOpenMenu={() => setMenuOpen(true)} />
        <div
          className="hide-scrollbar flex-1 overflow-y-auto px-4 py-4 md:px-6"
          data-app-page-content
        >
          <Suspense fallback={<AdminPageLoader />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
    </div>
  );
};

export default AdministrativeLayout;
