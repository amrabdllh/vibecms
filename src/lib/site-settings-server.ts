import { prisma } from "@/lib/prisma";
import {
  mergeSiteSettings,
  SITE_SETTINGS_DEFAULTS,
} from "@/lib/site-settings";
import type { SiteSettingRow, SiteSettings } from "@/lib/site-settings";

export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const rows = await prisma.$queryRaw<SiteSettingRow[]>`
      SELECT "key", "value"
      FROM "SiteSetting"
    `;

    return mergeSiteSettings(rows);
  } catch {
    return { ...SITE_SETTINGS_DEFAULTS };
  }
}
