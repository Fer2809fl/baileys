import type { WAMediaUpload } from "./Message.js";
import type { MessageRelayOptions } from "./Message.js";

export type ChatThemeSetting = {
  settingTimestampMs?: number;
  clearTheme?: boolean;
  colorSchemeId?: string;
  defaultWallpaper?: { isDoodleEnabled?: boolean };
  solidColor?: {
    colorLight?: string;
    colorDark?: string;
    isDoodleEnabled?: boolean;
    doodleLightArgb?: number;
    doodleDarkArgb?: number;
  };
  stockImage?: { stockImageId?: string; dimLevel?: number };
  customImage?: ChatCustomImageWallpaper;
  animatedWallpaper?: { animatedWallpaperId?: string; dimLevel?: number };
};

export type ChatCustomImageWallpaper = {
  directPath: string;
  mediaKey: Uint8Array;
  fileEncSha256: Uint8Array;
  fileSha256: Uint8Array;
  dimLevel?: number;
};

export type ChatThemeColorValue = string | number;

export type ChatThemeColorOptions = {
  colorLight?: ChatThemeColorValue;
  colorDark?: ChatThemeColorValue;
  backgroundLightArgb?: ChatThemeColorValue;
  backgroundDarkArgb?: ChatThemeColorValue;
  isDoodleEnabled?: boolean;
};

export type ChatWallpaperOptions = {
  dimLevel?: number;
  settingTimestampMs?: number;
  mediaUploadTimeoutMs?: number;
};

export type ChatWallpaperInput = WAMediaUpload | string | ChatCustomImageWallpaper;
