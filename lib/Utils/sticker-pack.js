const DEFAULT_EMOJIS = ["😀", "😂", "😍", "🔥", "👍", "🎉", "😎", "🤩", "💯", "🥳"];
const METADATA_SEPARATOR = "\u2063BAILEYS_META:";
const isMediaUpload = (value) => Buffer.isBuffer(value) || (value && typeof value === "object" && ("url" in value || "stream" in value));
const normalizeSticker = (entry, index) => {
  if (isMediaUpload(entry) && !("sticker" in entry) && !("data" in entry)) return { sticker: entry, emojis: [DEFAULT_EMOJIS[index % DEFAULT_EMOJIS.length]], accessibilityLabel: "", description: "", premium: false };
  if (!entry || typeof entry !== "object") throw new TypeError("makeStickerPack: invalid sticker at index " + index);
  const sticker = entry.sticker ?? entry.data;
  if (!isMediaUpload(sticker)) throw new TypeError("makeStickerPack: sticker at index " + index + " must be a Buffer, stream, or URL");
  const description = String(entry.description ?? entry.accessibilityLabel ?? "");
  return { sticker, emojis: Array.isArray(entry.emojis) ? entry.emojis : [DEFAULT_EMOJIS[index % DEFAULT_EMOJIS.length]], accessibilityLabel: String(entry.accessibilityLabel ?? description), description, premium: entry.premium === true };
};
export const encodeStickerMetadata = ({ premium = false, description = "", accessibilityLabel = description } = {}) => {
  const payload = Buffer.from(JSON.stringify({ premium: premium === true, description: String(description), accessibilityLabel: String(accessibilityLabel) })).toString("base64url");
  return String(accessibilityLabel) + METADATA_SEPARATOR + payload;
};
export const decodeStickerMetadata = (value = "") => {
  const label = String(value);
  const marker = label.lastIndexOf(METADATA_SEPARATOR);
  if (marker < 0) return { premium: false, description: label, accessibilityLabel: label };
  try {
    const metadata = JSON.parse(Buffer.from(label.slice(marker + METADATA_SEPARATOR.length), "base64url").toString("utf8"));
    return { premium: metadata.premium === true, description: String(metadata.description ?? label.slice(0, marker)), accessibilityLabel: String(metadata.accessibilityLabel ?? label.slice(0, marker)) };
  } catch { return { premium: false, description: label, accessibilityLabel: label }; }
};
export const makeStickerPack = ({ name, publisher = "Ourin AI", description = "", packId, stickers = [], cover, contextInfo } = {}) => {
  if (typeof name !== "string" || !name.trim()) throw new Error("makeStickerPack: name is required");
  if (!Array.isArray(stickers) || stickers.length === 0) throw new Error("makeStickerPack: at least one sticker is required");
  if (stickers.length > 60) throw new RangeError("makeStickerPack: a pack cannot contain more than 60 stickers");
  const normalizedStickers = stickers.map(normalizeSticker);
  const resolvedCover = cover ?? normalizedStickers[0].sticker;
  if (!isMediaUpload(resolvedCover)) throw new TypeError("makeStickerPack: cover must be a Buffer, stream, or URL");
  return { stickerPack: { name: name.trim(), publisher: String(publisher), description: String(description), ...(packId ? { packId: String(packId) } : {}), stickers: normalizedStickers, cover: resolvedCover }, ...(contextInfo ? { contextInfo } : {}) };
};