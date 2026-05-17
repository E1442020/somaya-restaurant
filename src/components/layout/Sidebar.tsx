import { NavLink, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  LayoutDashboard,
  ShoppingBag,
  ChefHat,
  UtensilsCrossed,
  Building2,
  Users,
  Tag,
  BarChart3,
  QrCode,
  Settings,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { useState } from "react";
import { useStore } from "../../store";
import { cn } from "../../lib/utils";

const navItems = [
  { path: "/", icon: LayoutDashboard, key: "dashboard" },
  { path: "/orders", icon: ShoppingBag, key: "orders" },
  { path: "/kitchen", icon: ChefHat, key: "kitchen" },
  { path: "/menu", icon: UtensilsCrossed, key: "menu" },
  { path: "/branches", icon: Building2, key: "branches" },
  { path: "/customers", icon: Users, key: "customers" },
  { path: "/coupons", icon: Tag, key: "coupons" },
  { path: "/analytics", icon: BarChart3, key: "analytics" },
  { path: "/qrmenu", icon: QrCode, key: "qrmenu" },
  { path: "/settings", icon: Settings, key: "settings" },
];

interface SidebarProps {
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export function Sidebar({ mobileOpen, onMobileClose }: SidebarProps) {
  const { t } = useTranslation();
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const orders = useStore((s) => s.orders);
  const restaurantName = useStore((s) => s.restaurantName);
  const restaurantNameAr = useStore((s) => s.restaurantNameAr);
  const language = useStore((s) => s.language);

  const activeOrderCount = orders.filter(
    (o) =>
      o.status === "pending" ||
      o.status === "confirmed" ||
      o.status === "preparing",
  ).length;

  return (
    <aside
      className={cn(
        "fixed md:relative inset-y-0 flex flex-col h-screen",
        "ltr:left-0 rtl:right-0",
        "ltr:border-r rtl:border-l border-slate-800/60 bg-slate-950",
        "transition-all duration-300 ease-in-out z-30",
        // Mobile: slide in/out (direction-aware); desktop: always visible
        mobileOpen
          ? "translate-x-0"
          : "ltr:-translate-x-full rtl:translate-x-full md:!translate-x-0",
        // Width: fixed on mobile, collapsible on desktop
        "w-64",
        collapsed ? "md:w-16" : "md:w-60",
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-800/60">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-amber-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-brand-500/30">
          <UtensilsCrossed size={16} className="text-white" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden flex-1">
            <p className="text-white font-bold text-sm leading-tight truncate">
              {language === "ar" ? restaurantNameAr : restaurantName}
            </p>
            <p className="text-slate-500 text-xs">{t("app.tagline")}</p>
          </div>
        )}
        {/* Mobile close button */}
        <button
          onClick={onMobileClose}
          className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors flex-shrink-0"
        >
          <X size={16} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 scrollbar-thin space-y-1">
        {navItems.map(({ path, icon: Icon, key }) => {
          const isActive =
            path === "/"
              ? location.pathname === "/"
              : location.pathname.startsWith(path);
          const badge =
            key === "orders" && activeOrderCount > 0 ? activeOrderCount : null;

          return (
            <NavLink
              key={path}
              to={path}
              onClick={onMobileClose}
              className={cn("sidebar-link relative", isActive && "active")}
              title={collapsed ? t(`nav.${key}`) : undefined}
            >
              <div className="relative flex-shrink-0">
                <Icon size={18} />
                {badge && (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-brand-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {badge > 9 ? "9+" : badge}
                  </span>
                )}
              </div>
              {!collapsed && <span>{t(`nav.${key}`)}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Collapse toggle — desktop only */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute ltr:-right-3 rtl:-left-3 top-20 w-6 h-6 bg-slate-800 border border-slate-700 rounded-full hidden md:flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-700 transition-colors shadow-md"
      >
        {collapsed ? (
          language === "ar" ? (
            <ChevronLeft size={12} />
          ) : (
            <ChevronRight size={12} />
          )
        ) : language === "ar" ? (
          <ChevronRight size={12} />
        ) : (
          <ChevronLeft size={12} />
        )}
      </button>

      {/* Footer */}
      <div className="border-t border-slate-800/60 px-2 py-3">
        <div
          className={cn(
            "flex items-center gap-3 px-3 py-2 rounded-xl",
            collapsed && "md:justify-center",
          )}
        >
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-400 to-amber-400 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-bold text-white">A</span>
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <p className="text-xs font-medium text-slate-200 truncate">
                Admin User
              </p>
              <p className="text-xs text-slate-500 truncate">eman@res.com</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
