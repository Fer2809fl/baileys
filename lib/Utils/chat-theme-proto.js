import $protobuf from "protobufjs/minimal.js";
import { proto } from "../../WAProto/index.js";

const Reader = $protobuf.Reader;
const protocol = proto.Message.ProtocolMessage;
const TYPE_CHAT_THEME_SETTING = 34;

if (protocol.Type && protocol.Type.CHAT_THEME_SETTING == null) {
  protocol.Type.CHAT_THEME_SETTING = TYPE_CHAT_THEME_SETTING;
  protocol.Type[TYPE_CHAT_THEME_SETTING] = "CHAT_THEME_SETTING";
}

const originalEncode = protocol.encode;
if (!originalEncode.__chatThemeSettingPatched) {
  const encodeBytes = (writer, tag, value) => {
    if (value != null) writer.uint32(tag).bytes(value);
  };
  const encodeString = (writer, tag, value) => {
    if (value != null) writer.uint32(tag).string(value);
  };
  const encodeFloat = (writer, tag, value) => {
    if (value != null) writer.uint32(tag).float(value);
  };
  const encodeBool = (writer, tag, value) => {
    if (value != null) writer.uint32(tag).bool(value);
  };
  const encodeThemeSetting = (writer, theme) => {
    if (theme.settingTimestampMs != null) writer.uint32(8).int64(theme.settingTimestampMs);
    encodeBool(writer, 16, theme.clearTheme);
    encodeString(writer, 26, theme.colorSchemeId);

    if (theme.defaultWallpaper) {
      writer.uint32(82).fork();
      encodeBool(writer, 8, theme.defaultWallpaper.isDoodleEnabled);
      writer.ldelim();
    }
    if (theme.solidColor) {
      const color = theme.solidColor;
      writer.uint32(90).fork();
      if (color.backgroundLightArgb != null) writer.uint32(13).fixed32(color.backgroundLightArgb >>> 0);
      if (color.backgroundDarkArgb != null) writer.uint32(21).fixed32(color.backgroundDarkArgb >>> 0);
      encodeBool(writer, 24, color.isDoodleEnabled);
      if (color.doodleLightArgb != null) writer.uint32(37).fixed32(color.doodleLightArgb >>> 0);
      if (color.doodleDarkArgb != null) writer.uint32(45).fixed32(color.doodleDarkArgb >>> 0);
      writer.ldelim();
    }
    if (theme.stockImage) {
      writer.uint32(98).fork();
      encodeString(writer, 10, theme.stockImage.stockImageId);
      encodeFloat(writer, 21, theme.stockImage.dimLevel);
      writer.ldelim();
    }
    if (theme.customImage) {
      const image = theme.customImage;
      writer.uint32(106).fork();
      encodeString(writer, 10, image.directPath);
      encodeBytes(writer, 18, image.mediaKey);
      encodeBytes(writer, 26, image.fileEncSha256);
      encodeBytes(writer, 34, image.fileSha256);
      encodeFloat(writer, 45, image.dimLevel);
      writer.ldelim();
    }
    if (theme.animatedWallpaper) {
      writer.uint32(114).fork();
      encodeString(writer, 10, theme.animatedWallpaper.animatedWallpaperId);
      encodeFloat(writer, 21, theme.animatedWallpaper.dimLevel);
      writer.ldelim();
    }
  };

  const patchedEncode = function encode(message, writer) {
    const encoded = originalEncode.call(this, message, writer);
    if (message?.chatThemeSetting) {
      encoded.uint32(242).fork(); // ProtocolMessage.chatThemeSetting = field 30
      encodeThemeSetting(encoded, message.chatThemeSetting);
      encoded.ldelim();
    }
    return encoded;
  };
  patchedEncode.__chatThemeSettingPatched = true;
  protocol.encode = patchedEncode;
}

const decodeNested = (reader, length, fields) => {
  const end = reader.pos + length;
  const value = {};
  while (reader.pos < end) {
    const tag = reader.uint32();
    const field = tag >>> 3;
    const wire = tag & 7;
    const decoder = fields[field];
    if (decoder && decoder.wire === wire) {
      value[decoder.name] = decoder.read(reader);
    } else {
      reader.skipType(wire);
    }
  }
  return value;
};

const decodeDefaultWallpaper = (reader, length) =>
  decodeNested(reader, length, {
    1: { name: "isDoodleEnabled", wire: 0, read: (r) => r.bool() },
  });
const decodeSolidColor = (reader, length) =>
  decodeNested(reader, length, {
    1: { name: "backgroundLightArgb", wire: 5, read: (r) => r.fixed32() },
    2: { name: "backgroundDarkArgb", wire: 5, read: (r) => r.fixed32() },
    3: { name: "isDoodleEnabled", wire: 0, read: (r) => r.bool() },
    4: { name: "doodleLightArgb", wire: 5, read: (r) => r.fixed32() },
    5: { name: "doodleDarkArgb", wire: 5, read: (r) => r.fixed32() },
  });
const decodeStockImage = (reader, length) =>
  decodeNested(reader, length, {
    1: { name: "stockImageId", wire: 2, read: (r) => r.string() },
    2: { name: "dimLevel", wire: 5, read: (r) => r.float() },
  });
const decodeCustomImage = (reader, length) =>
  decodeNested(reader, length, {
    1: { name: "directPath", wire: 2, read: (r) => r.string() },
    2: { name: "mediaKey", wire: 2, read: (r) => r.bytes() },
    3: { name: "fileEncSha256", wire: 2, read: (r) => r.bytes() },
    4: { name: "fileSha256", wire: 2, read: (r) => r.bytes() },
    5: { name: "dimLevel", wire: 5, read: (r) => r.float() },
  });
const decodeAnimatedWallpaper = (reader, length) =>
  decodeNested(reader, length, {
    1: { name: "animatedWallpaperId", wire: 2, read: (r) => r.string() },
    2: { name: "dimLevel", wire: 5, read: (r) => r.float() },
  });
const decodeThemeSetting = (reader, length) =>
  decodeNested(reader, length, {
    1: { name: "settingTimestampMs", wire: 0, read: (r) => r.int64() },
    2: { name: "clearTheme", wire: 0, read: (r) => r.bool() },
    3: { name: "colorSchemeId", wire: 2, read: (r) => r.string() },
    10: { name: "defaultWallpaper", wire: 2, read: (r) => decodeDefaultWallpaper(r, r.uint32()) },
    11: { name: "solidColor", wire: 2, read: (r) => decodeSolidColor(r, r.uint32()) },
    12: { name: "stockImage", wire: 2, read: (r) => decodeStockImage(r, r.uint32()) },
    13: { name: "customImage", wire: 2, read: (r) => decodeCustomImage(r, r.uint32()) },
    14: { name: "animatedWallpaper", wire: 2, read: (r) => decodeAnimatedWallpaper(r, r.uint32()) },
  });

const originalDecode = protocol.decode;
if (!originalDecode.__chatThemeSettingPatched) {
  const patchedDecode = function decode(reader, length, error) {
    const source = reader instanceof Reader ? reader.buf : reader;
    const start = reader instanceof Reader ? reader.pos : 0;
    const end = length === undefined
      ? (reader instanceof Reader ? reader.len : source.length)
      : start + length;
    const decoded = originalDecode.call(this, reader, length, error);
    const scan = Reader.create(source);
    scan.pos = start;
    while (scan.pos < end) {
      const tag = scan.uint32();
      if (tag === error) break;
      if ((tag >>> 3) === 30 && (tag & 7) === 2) {
        decoded.chatThemeSetting = decodeThemeSetting(scan, scan.uint32());
      } else {
        scan.skipType(tag & 7);
      }
    }
    return decoded;
  };
  patchedDecode.__chatThemeSettingPatched = true;
  protocol.decode = patchedDecode;
}

const originalVerify = protocol.verify;
if (!originalVerify.__chatThemeSettingPatched) {
  const patchedVerify = function verify(message) {
    if (message?.type === TYPE_CHAT_THEME_SETTING) {
      return originalVerify.call(this, { ...message, type: 32 });
    }
    return originalVerify.call(this, message);
  };
  patchedVerify.__chatThemeSettingPatched = true;
  protocol.verify = patchedVerify;
}

const originalFromObject = protocol.fromObject;
if (!originalFromObject.__chatThemeSettingPatched) {
  const patchedFromObject = function fromObject(object) {
    if (object?.type === "CHAT_THEME_SETTING") {
      return originalFromObject.call(this, { ...object, type: TYPE_CHAT_THEME_SETTING });
    }
    return originalFromObject.call(this, object);
  };
  patchedFromObject.__chatThemeSettingPatched = true;
  protocol.fromObject = patchedFromObject;
}

export { TYPE_CHAT_THEME_SETTING };
