import { Link, useNavigate } from "@tanstack/react-router";
import { Home, MessageCircle, User, Users } from "lucide-react";

export type MobileNavTab = "overview" | "messages" | "members" | "profile";

interface MobileBottomNavProps {
  activeTab: MobileNavTab;
  onSelectDashboardTab?: (tab: "overview" | "messages" | "profile") => void;
}

export function MobileBottomNav({ activeTab, onSelectDashboardTab }: MobileBottomNavProps) {
  const navigate = useNavigate();

  const goDashboardTab = (tab: "overview" | "messages" | "profile") => {
    if (onSelectDashboardTab) {
      onSelectDashboardTab(tab);
      return;
    }
    navigate({ to: "/dashboard", search: { tab } as any });
  };

  const itemClass = (active: boolean) =>
    `flex flex-col items-center justify-center gap-0.5 rounded-xl px-3.5 py-1.5 font-ui text-[11px] transition-all ${
      active
        ? "bg-[#F89F4D] font-bold text-[#2D090F] shadow-md"
        : "font-medium text-[#F5EBDD]/80 hover:text-[#F89F4D]"
    }`;

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-3 left-3 right-3 z-40 flex h-[68px] items-center justify-around rounded-2xl border border-[#D4A36A]/50 bg-[#4A000E]/95 px-2 text-[#F5EBDD] shadow-[0_12px_36px_rgba(0,0,0,0.45)] backdrop-blur-md lg:hidden"
    >
      <button
        type="button"
        onClick={() => goDashboardTab("overview")}
        aria-current={activeTab === "overview" ? "page" : undefined}
        className={itemClass(activeTab === "overview")}
      >
        <Home className="h-4 w-4" />
        <span>Home</span>
      </button>

      <button
        type="button"
        onClick={() => goDashboardTab("messages")}
        aria-current={activeTab === "messages" ? "page" : undefined}
        className={itemClass(activeTab === "messages")}
      >
        <MessageCircle className="h-4 w-4" />
        <span>Messages</span>
      </button>

      <Link
        to="/profiles"
        aria-current={activeTab === "members" ? "page" : undefined}
        className={itemClass(activeTab === "members")}
      >
        <Users className="h-4 w-4" />
        <span>Members</span>
      </Link>

      <button
        type="button"
        onClick={() => goDashboardTab("profile")}
        aria-current={activeTab === "profile" ? "page" : undefined}
        className={itemClass(activeTab === "profile")}
      >
        <User className="h-4 w-4" />
        <span>My Profile</span>
      </button>
    </nav>
  );
}
