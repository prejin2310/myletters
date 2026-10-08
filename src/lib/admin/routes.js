export const ADMIN_LOGIN_PATH = "/a/admin/login";
export const ADMIN_HOME_PATH = "/a/admin";

export const ADMIN_NAVIGATION = [
  { label: "Main", items: [{ label: "Overview", href: ADMIN_HOME_PATH, icon: "LayoutDashboard" }, { label: "Users", href: "/a/admin/users", icon: "Users" }, { label: "Invitations", href: "/a/admin/invitations", icon: "Mail" }] },
  { label: "Content", items: [{ label: "Templates", href: "/a/admin/templates", icon: "LayoutTemplate" }, { label: "Categories", href: "/a/admin/categories", icon: "Tags" }, { label: "Template QA", href: "/a/admin/template-qa", icon: "BadgeCheck" }, { label: "Sample Data", href: "/a/admin/sample-data", icon: "Database" }] },
  { label: "Library", items: [{ label: "Audio Library", href: "/a/admin/audio", icon: "Music" }, { label: "Symbol Library", href: "/a/admin/symbols", icon: "Shapes" }] },
  { label: "Business", items: [{ label: "Custom Design", href: "/a/admin/custom-design", icon: "Palette" }, { label: "Orders", href: "/a/admin/orders", icon: "Receipt" }, { label: "Payments", href: "/a/admin/payments", icon: "CreditCard" }, { label: "Publishing", href: "/a/admin/publishing", icon: "Send" }] },
  { label: "Insights", items: [{ label: "Analytics", href: "/a/admin/analytics", icon: "ChartNoAxesCombined" }] },
  { label: "System", items: [{ label: "Audit Log", href: "/a/admin/audit", icon: "ScrollText" }, { label: "Settings", href: "/a/admin/settings", icon: "Settings" }] }
];

export function getAdminNavigationItem(pathname) {
  return ADMIN_NAVIGATION.flatMap((group) => group.items).find((item) => item.href === pathname) || null;
}
