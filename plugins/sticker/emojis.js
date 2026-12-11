// @generated wudysoft-api — /api/sticker/emojis (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "sticker/emojis",
  name: "emojis",
  params: ["action"],
  required: ["action"],
  actions: ["search", "related", "models"],
  primary: null,
  image: null,
  title: "Emojis"
};

export default {
  name: "emojis",
  aliases: [],
  description: "Emojis (API sticker)",
  example: "emojis",
  category: "Sticker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
