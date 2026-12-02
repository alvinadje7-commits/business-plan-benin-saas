import type { ReactNode } from "react";
import type { AzuleView } from "../AzuleApp";
import { AzuleSidebar } from "./AzuleSidebar";
import { AzuleHeader } from "./AzuleHeader";

export function AzuleShell({ children, view, onNavigate }: {
  children: ReactNode;
  view: AzuleView;
  onNavigate: (v: AzuleView) => void;
}) {
  return (
    <div className="flex flex-col min-h-screen">
      <AzuleSidebar active={view} onNavigate={onNavigate} />
      <div className="flex-1 flex flex-col min-w-0">
        <AzuleHeader />
        <main className="flex-1 p-3 lg:p-5 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
