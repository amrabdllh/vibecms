export type AppRole = "Admin" | "Owner" | "Kasir";

export const ALL_ROLES: AppRole[] = ["Admin", "Owner", "Kasir"];
export const OWNER_ROLES: AppRole[] = ["Admin", "Owner"];

export interface AccessRule {
  prefix: string;
  roles: AppRole[];
}

export const PAGE_ACCESS_RULES: AccessRule[] = [
  { prefix: "/akun", roles: ["Admin"] },
  { prefix: "/menu", roles: OWNER_ROLES },
  { prefix: "/galeri", roles: OWNER_ROLES },
  { prefix: "/banner", roles: OWNER_ROLES },
  { prefix: "/testimoni", roles: OWNER_ROLES },
  { prefix: "/pesan", roles: OWNER_ROLES },
  { prefix: "/pengaturan-landing", roles: OWNER_ROLES },
  { prefix: "/laporan", roles: OWNER_ROLES },
  { prefix: "/transaksi", roles: ALL_ROLES },
  { prefix: "/riwayat", roles: ALL_ROLES },
  { prefix: "/stok", roles: ALL_ROLES },
  { prefix: "/dashboard", roles: ALL_ROLES },
  { prefix: "/profil", roles: ALL_ROLES },
];

export const API_ACCESS_RULES: AccessRule[] = [
  { prefix: "/api/akun", roles: ["Admin"] },
  { prefix: "/api/login-activity", roles: ["Admin"] },
  { prefix: "/api/menu", roles: OWNER_ROLES },
  { prefix: "/api/galeri", roles: OWNER_ROLES },
  { prefix: "/api/banner", roles: OWNER_ROLES },
  { prefix: "/api/testimoni", roles: OWNER_ROLES },
  { prefix: "/api/contact-messages", roles: OWNER_ROLES },
  { prefix: "/api/site-settings", roles: OWNER_ROLES },
  { prefix: "/api/uploads", roles: OWNER_ROLES },
  { prefix: "/api/laporan", roles: OWNER_ROLES },
  { prefix: "/api/transaksi", roles: ALL_ROLES },
  { prefix: "/api/stok", roles: ALL_ROLES },
  { prefix: "/api/stok-history", roles: ALL_ROLES },
  { prefix: "/api/dashboard", roles: ALL_ROLES },
  { prefix: "/api/notifications", roles: ALL_ROLES },
  { prefix: "/api/profil", roles: ALL_ROLES },
];

export function isAppRole(role: unknown): role is AppRole {
  return typeof role === "string" && ALL_ROLES.includes(role as AppRole);
}

export function pathMatchesPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function rolesForPath(
  pathname: string,
  rules: AccessRule[],
  fallback: AppRole[] = ALL_ROLES
): AppRole[] {
  return (
    rules.find((rule) => pathMatchesPrefix(pathname, rule.prefix))?.roles ??
    fallback
  );
}

export function canAccessPath(
  pathname: string,
  role: unknown,
  rules: AccessRule[]
): boolean {
  if (!isAppRole(role)) return false;
  return rolesForPath(pathname, rules).includes(role);
}
