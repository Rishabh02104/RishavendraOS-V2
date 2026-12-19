import { ReactNode } from "react";

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return <main className="bg-[#101110] text-[#f6f4ec]">{children}</main>;
}
