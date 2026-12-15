import { Carousel, downloadContentFromMessage, getUrlFromDirectPath, makeStickerPack, decodeStickerMetadata } from '../lib/index.js';
import type { WASocket } from '../lib/index.js';
import type { SignalKeyStoreWithTransaction } from '../lib/Types/Auth.js';
import type { MediaDownloadOptions } from '../lib/Utils/messages-media.js';

declare const socket: WASocket;

const carousel = new Carousel(socket);
carousel.addCard({
  header: {
    hasMediaAttachment: true,
    imageMessage: { mimetype: 'image/jpeg' }
  }
});

const mediaOptions: MediaDownloadOptions = {
  host: 'mmg.whatsapp.net',
  startByte: 0
};

const mediaUrl: string = getUrlFromDirectPath('/media/path', mediaOptions.host);

declare const transactionKeys: SignalKeyStoreWithTransaction;
transactionKeys.disposeTransactionStorage?.();

void mediaUrl;
void downloadContentFromMessage(
  {
    mediaKey: new Uint8Array(32),
    directPath: '/media/path'
  },
  'image',
  mediaOptions
);

const stickerPack = makeStickerPack({
  name: "Typed pack",
  stickers: [{ sticker: Buffer.from("webp"), premium: true, description: "Premium sticker" }]
});
const firstSticker = stickerPack.stickerPack.stickers[0];
const stickerPremium: boolean = "premium" in firstSticker ? firstSticker.premium ?? false : false;
const stickerMetadata = decodeStickerMetadata("label");
void stickerPremium;
void stickerMetadata;
