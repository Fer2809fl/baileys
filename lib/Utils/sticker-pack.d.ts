import type { StickerPackContent } from "../Types/Message.js";
export type MakeStickerPackOptions = StickerPackContent & {
  contextInfo?: any;
};
export type StickerMetadata = {
  premium: boolean;
  description: string;
  accessibilityLabel: string;
};
export declare const encodeStickerMetadata: (metadata?: Partial<StickerMetadata>) => string;
export declare const decodeStickerMetadata: (value?: string) => StickerMetadata;
export declare const makeStickerPack: (
  options?: MakeStickerPackOptions,
) => {
  stickerPack: StickerPackContent;
  contextInfo?: any;
};
