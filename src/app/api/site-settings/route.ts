import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/site-settings-server";
import {
  sanitizeSiteSettings,
  SITE_SETTING_KEYS,
} from "@/lib/site-settings";

export async function GET() {
  const settings = await getSiteSettings();
  return Response.json(settings);
}

export async function PUT(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const settings = sanitizeSiteSettings(body);

    await Promise.all(
      SITE_SETTING_KEYS.map((key) =>
        prisma.$executeRaw`
          INSERT INTO "SiteSetting" ("key", "value", "updatedAt")
          VALUES (${key}, ${settings[key]}, CURRENT_TIMESTAMP)
          ON CONFLICT("key") DO UPDATE SET
            "value" = excluded."value",
            "updatedAt" = CURRENT_TIMESTAMP
        `
      )
    );

    return Response.json(settings);
  } catch {
    return Response.json(
      { error: "Gagal menyimpan pengaturan landing" },
      { status: 500 }
    );
  }
}
