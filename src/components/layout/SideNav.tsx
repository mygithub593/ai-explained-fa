import { SideNavContent } from "./SideNavContent";

export function SideNav() {
  return (
    <nav className="scrollbar-autohide sticky top-14 h-[calc(100vh-3.5rem)] w-64 shrink-0 border-e border-border overflow-y-auto py-6 pe-4 hidden lg:block">
      <SideNavContent />
    </nav>
  );
}
