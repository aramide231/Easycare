import * as React from "react";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Context: open state shared between trigger, content and items      */
/* ------------------------------------------------------------------ */

type DropdownContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
};

const DropdownContext = React.createContext<DropdownContextValue | null>(null);

const useDropdown = () => {
  const ctx = React.useContext(DropdownContext);
  if (!ctx)
    throw new Error("Dropdown components must be used inside <DropdownMenu>");
  return ctx;
};

/* ------------------------------------------------------------------ */
/* Root: wraps trigger + content, tracks outside clicks               */
/* ------------------------------------------------------------------ */

const DropdownMenu = ({ children }: { children: React.ReactNode }) => {
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <DropdownContext.Provider value={{ open, setOpen }}>
      <div ref={containerRef} className="relative inline-block">
        {children}
      </div>
    </DropdownContext.Provider>
  );
};

/* ------------------------------------------------------------------ */
/* Trigger: toggles the menu. `asChild` renders your own element       */
/* ------------------------------------------------------------------ */

type TriggerProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  asChild?: boolean;
  children: React.ReactNode;
};

const DropdownMenuTrigger = ({ asChild, children, ...props }: TriggerProps) => {
  const { open, setOpen } = useDropdown();

  if (asChild && React.isValidElement(children)) {
    const child = children as React.ReactElement<{
      onClick?: (e: React.MouseEvent) => void;
    }>;
    return React.cloneElement(child, {
      onClick: (e: React.MouseEvent) => {
        child.props.onClick?.(e);
        setOpen(!open);
      },
    });
  }

  return (
    <button type="button" onClick={() => setOpen(!open)} {...props}>
      {children}
    </button>
  );
};

/* ------------------------------------------------------------------ */
/* Content: the panel. `align` = "start" | "center" | "end"             */
/* ------------------------------------------------------------------ */

type ContentProps = React.HTMLAttributes<HTMLDivElement> & {
  align?: "start" | "center" | "end";
};

const DropdownMenuContent = ({
  align = "center",
  className,
  children,
  ...props
}: ContentProps) => {
  const { open } = useDropdown();
  if (!open) return null;

  const alignClass =
    align === "start"
      ? "left-0"
      : align === "end"
        ? "right-0"
        : "left-1/2 -translate-x-1/2";

  return (
    <div
      role="menu"
      className={cn(
        "absolute top-full z-50 mt-2 min-w-[8rem] rounded-md border border-gray-200 bg-gray-50 p-1 text-sm shadow-md",
        alignClass,
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Item: a menu entry. Closes the menu on click                         */
/* ------------------------------------------------------------------ */

type ItemProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

const DropdownMenuItem = ({
  className,
  onClick,
  children,
  ...props
}: ItemProps) => {
  const { setOpen } = useDropdown();

  return (
    <button
      type="button"
      role="menuitem"
      onClick={(e) => {
        onClick?.(e);
        setOpen(false);
      }}
      className={cn(
        "flex w-full cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm font-medium text-gray-500 transition-colors hover:bg-gray-50 disabled:pointer-events-none disabled:opacity-50 [&>svg]:size-4 [&>svg]:shrink-0",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
};

// Optional extras

const DropdownMenuLabel = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn("px-2 py-1.5 text-sm font-semibold", className)}
    {...props}
  />
);

const DropdownMenuSeparator = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("mx-1 my-1 h-px bg-gray-200", className)} {...props} />
);

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
};
