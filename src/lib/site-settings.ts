export interface SiteSettings {
  brandName: string;
  heroBadge: string;
  heroTitle: string;
  heroAccent: string;
  heroDescription: string;
  aboutEyebrow: string;
  aboutTitle: string;
  aboutText1: string;
  aboutText2: string;
  address: string;
  phoneLabel: string;
  whatsappNumber: string;
  operationalHours: string;
  mapQuery: string;
  instagramUrl: string;
  tiktokUrl: string;
}

export const SITE_SETTINGS_DEFAULTS: SiteSettings = {
  brandName: "VibeCMS",
  heroBadge: "Kebab Premium #1",
  heroTitle: "VibeCMS:",
  heroAccent: "F&B Edition",
  heroDescription:
    "Kebab paling enak di Bekasi. Terbuat dari daging pilihan, sayur segar, dan racikan saus khas yang bikin nagih.",
  aboutEyebrow: "Cerita Kami",
  aboutTitle: "Tentang Kami",
  aboutText1:
    "Vibe Kebab adalah destinasi kuliner kebab premium di Bekasi yang mengutamakan rasa, kualitas, dan kepuasan pelanggan. Kami menyajikan kebab dengan bahan segar, racikan bumbu khas, dan isian melimpah setiap hari.",
  aboutText2:
    "Berdiri sejak 2020, kami terus berinovasi untuk menghadirkan pengalaman makan kebab terbaik untuk Anda dan keluarga.",
  address: "Jl. Raya Bekasi No.123, Bekasi Timur, Jawa Barat 17113",
  phoneLabel: "0812-3456-7890",
  whatsappNumber: "6281234567890",
  operationalHours: "Setiap Hari: 10:00 - 22:00 WIB",
  mapQuery: "Bekasi Timur",
  instagramUrl: "",
  tiktokUrl: "",
};

export const SITE_SETTING_KEYS = Object.keys(
  SITE_SETTINGS_DEFAULTS
) as Array<keyof SiteSettings>;

export interface SiteSettingRow {
  key: string;
  value: string;
}

export function isSiteSettingKey(key: string): key is keyof SiteSettings {
  return SITE_SETTING_KEYS.includes(key as keyof SiteSettings);
}

export function mergeSiteSettings(rows: SiteSettingRow[]): SiteSettings {
  const settings = { ...SITE_SETTINGS_DEFAULTS };

  for (const row of rows) {
    if (isSiteSettingKey(row.key)) {
      settings[row.key] = row.value;
    }
  }

  return settings;
}

export function sanitizeSiteSettings(
  input: Record<string, unknown>
): SiteSettings {
  const settings = { ...SITE_SETTINGS_DEFAULTS };

  for (const key of SITE_SETTING_KEYS) {
    const value = input[key];
    if (typeof value === "string") {
      settings[key] = value.trim();
    }
  }

  return settings;
}
