// @generated wudysoft-api — /api/download/telegram
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/telegram",
  name: "download-telegram",
  versions: [1, 2],
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Telegram",
  kind: "data",
  resp: ["status", "link", "file_name", "expiry"]
};

export default {
  name: "download-telegram",
  aliases: ["downloadtelegram"],
  description: "Telegram (API download) · 2 versi",
  example: "download-telegram <url> --v 2",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
