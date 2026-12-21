// @generated wudysoft-api — /api/download/telegram (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/telegram","name":"download-telegram","versions":[1,2],"v":{"1":{"params":["url"],"required":["url"],"kind":"data","resp":["status","link","file_name","expiry"]},"2":{"params":["url"],"required":["url"]}},"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Telegram"};

export default {
  name: "download-telegram",
  aliases: ["downloadtelegram","telegram"],
  description: "Telegram (API download) · 2 versi",
  example: "download-telegram <url> --v 2",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
