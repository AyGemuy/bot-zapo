import { app } from "@/core/state.js";
import "@/core/config.js";
import * as fakeThumb from "@/media/fake-thumb.js";
fakeThumb.warmThumbs(); // siapkan thumbnail di latar belakang (tidak pernah melempar)
function getBaseKey() {
  return {
    participant: "13135550002@s.whatsapp.net",
    remoteJid: "status@broadcast"
  };
}
function metaQuoted(ctx) {
  const name = ctx?.pushname || ctx?.getName?.() || "User";
  return {
    key: {
      participant: "13135550002@s.whatsapp.net",
      remoteJid: "status@broadcast"
    },
    message: {
      contactMessage: {
        displayName: name,
        vcard: `BEGIN:VCARD\nVERSION:3.0\nN:;${name};;;\nFN:${name}\nTEL;waid=13135550002:+13135550002\nEND:VCARD`
      }
    }
  };
}
function textQuoted(ctx) {
  return {
    key: getBaseKey(),
    message: {
      conversation: `Hai ${ctx?.pushname || ctx?.getName?.() || "User"} 👋`
    }
  };
}
function contactQuoted(ctx) {
  const botName = app.config?.name || "Bot";
  const botNum = app.config?.author?.number || "628000000000";
  return {
    key: getBaseKey(),
    message: {
      contactMessage: {
        displayName: "─ " + botName,
        vcard: `BEGIN:VCARD\nVERSION:3.0\nN:;${botName};;;\nFN:${botName}\nitem1.TEL;waid=${botNum}:+${botNum}\nitem1.X-ABLabel:Ponsel\nEND:VCARD`,
        sendEphemeral: true
      }
    }
  };
}
function locationQuoted(ctx) {
  return {
    key: getBaseKey(),
    message: {
      locationMessage: {
        name: `📍 Hai ${ctx?.pushname || ctx?.getName?.() || "User"}`,
        jpegThumbnail: fakeThumb.botThumb("pdf")
      }
    }
  };
}
function extendedQuoted(ctx) {
  return {
    key: getBaseKey(),
    message: {
      extendedTextMessage: {
        text: `Powered by ${app.config?.name || "Bot"}`,
        title: `${app.config?.name || "Bot"} WhatsApp Assistant`,
        description: `Halo ${ctx?.pushname || ctx?.getName?.() || "User"}, ada yang bisa saya bantu?`,
        matchedText: "https://whatsapp.com",
        previewType: "NONE",
        renderLargerThumbnail: false
      }
    }
  };
}
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
function botName() {
  return app.config?.name || "Bot";
}
const DOC_EXTS = ["pdf", "docx", "xlsx", "pptx", "zip", "apk"];
const DOC_TITLES = ["Assistant", "Invoice", "Laporan", "Panduan", "Katalog", "Notulen"];
function randSize() {
  return String(Math.floor(1.2e6 + Math.random() * 8e6));
} // 1–9 MB
/** Fake dokumen: ekstensi acak (pdf/docx/xlsx/pptx/zip/apk) dengan thumbnail berwarna sesuai jenis file. */
function documentQuoted(ctx, ext = pick(DOC_EXTS)) {
  const e = fakeThumb.cleanExt(ext);
  const fileName = `${botName()} - ${pick(DOC_TITLES)}.${e}`;
  return {
    key: getBaseKey(),
    message: {
      documentMessage: {
        title: fileName,
        fileName,
        mimetype: fakeThumb.mimeForExt(e),
        ...(fakeThumb.EXT_INFO[e].pages ? { pageCount: 1 + Math.floor(Math.random() * 40) } : {}),
        fileLength: randSize(),
        jpegThumbnail: fakeThumb.botThumb(e)
      }
    }
  };
}
/** Fake dokumen dengan PRATINJAU GAMBAR (gambar thumb bot) — tampil seperti file yang bisa dibuka. */
function docQuoted(ctx, ext = pick(["pdf", "docx", "pptx"])) {
  const e = fakeThumb.cleanExt(ext);
  const fileName = `${botName()} Preview.${e}`;
  return {
    key: getBaseKey(),
    message: {
      documentMessage: {
        title: fileName,
        fileName,
        mimetype: fakeThumb.mimeForExt(e),
        pageCount: 1 + Math.floor(Math.random() * 12),
        fileLength: randSize(),
        caption: `Halo ${ctx?.pushname || ctx?.getName?.() || "User"} 👋`,
        jpegThumbnail: fakeThumb.botThumb(e)
      }
    }
  };
}
/** Fake gambar: bubble foto dengan preview dan caption. */
function imageQuoted(ctx) {
  return {
    key: getBaseKey(),
    message: {
      imageMessage: {
        mimetype: "image/jpeg",
        caption: `${botName()} • ${ctx?.pushname || ctx?.getName?.() || "User"}`,
        fileLength: randSize(),
        height: 720,
        width: 720,
        jpegThumbnail: fakeThumb.botThumb("pdf")
      }
    }
  };
}
function orderQuoted(ctx) {
  return {
    key: getBaseKey(),
    message: {
      orderMessage: {
        orderId: "BOT-" + Date.now(),
        thumbnail: fakeThumb.botThumb("pdf"),
        itemCount: 1,
        status: "INQUIRY",
        surface: "CATALOG",
        message: `${app.config?.name || "Bot"} Service`,
        orderTitle: `Notification for ${ctx?.pushname || ctx?.getName?.() || "User"}`,
        sellerJid: "0@s.whatsapp.net",
        token: "AR4+",
        totalAmount1000: "5000000",
        totalCurrencyCode: "IDR"
      }
    }
  };
}
function productQuoted(ctx) {
  return {
    key: getBaseKey(),
    message: {
      productMessage: {
        product: {
          productImage: {
            mimetype: "image/jpeg",
            jpegThumbnail: fakeThumb.botThumb("pdf")
          },
          productId: "BOT-" + Math.floor(Math.random() * 1e4),
          title: `Service by ${app.config?.name || "Bot"}`,
          description: `Halo ${ctx?.pushname || ctx?.getName?.() || "User"}!`,
          currencyCode: "IDR",
          priceAmount1000: "0",
          retailerId: app.config?.name || "Bot",
          url: "https://whatsapp.com",
          productImageCount: 1
        },
        businessOwnerJid: "0@s.whatsapp.net"
      }
    }
  };
}
function liveQuoted(ctx) {
  return {
    key: getBaseKey(),
    message: {
      liveLocationMessage: {
        degreesLatitude: -6.2088,
        degreesLongitude: 106.8456,
        caption: `📌 Lokasi Aktif: ${app.config?.name || "Bot"}`,
        sequenceNumber: "165723847289",
        timeOffset: 86400,
        jpegThumbnail: fakeThumb.botThumb("pdf")
      }
    }
  };
}
function pollQuoted(ctx) {
  return {
    key: getBaseKey(),
    message: {
      pollCreationMessage: {
        name: `Halo ${ctx?.pushname || ctx?.getName?.() || "User"}!`,
        options: [
          {
            optionName: "Menu"
          },
          {
            optionName: "Owner"
          },
          {
            optionName: "Ping"
          }
        ],
        selectableOptionsCount: 1
      }
    }
  };
}
function simpleQuoted(ctx) {
  const quotedList = [
    metaQuoted,
    contactQuoted,
    locationQuoted,
    textQuoted,
    extendedQuoted,
    documentQuoted,
    docQuoted,
    imageQuoted,
    orderQuoted,
    productQuoted,
    liveQuoted,
    pollQuoted
  ];
  const randomIndex = Math.floor(Math.random() * quotedList.length);
  return quotedList[randomIndex](ctx);
}

export {
  metaQuoted,
  textQuoted,
  contactQuoted,
  locationQuoted,
  extendedQuoted,
  documentQuoted,
  docQuoted,
  imageQuoted,
  orderQuoted,
  productQuoted,
  liveQuoted,
  pollQuoted,
  simpleQuoted
};
