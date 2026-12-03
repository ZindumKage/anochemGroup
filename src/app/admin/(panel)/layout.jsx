import AdminShell from "@/components/admin/AdminShell";

// Everything inside (panel) requires a logged-in admin. /admin/login sits outside this group.
export default function PanelLayout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}
