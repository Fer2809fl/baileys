import { proto } from "../../WAProto/index.js";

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
      encodeString(writer, 10, color.colorLight);
      encodeString(writer, 18, color.colorDark);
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

export { TYPE_CHAT_THEME_SETTING };
