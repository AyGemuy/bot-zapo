// @generated wudysoft-api — /api/download/telegram/stories (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/telegram/stories",
  name: "telegram-stories",
  params: ["username", "action"],
  required: ["username"],
  actions: ["latest", "archive"],
  primary: "username",
  image: null,
  title: "Telegram Stories"
};

export default {
  name: "telegram-stories",
  aliases: ["telegramstories"],
  description: "Telegram Stories (API download)",
  example: "telegram-stories <username>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
