// @generated wudysoft-api — /api/ai/char-cafe (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/char-cafe",
  name: "char-cafe",
  params: ["action"],
  required: ["action"],
  actions: ["search", "chat"],
  primary: null,
  image: null,
  title: "Char Cafe",
  resp: ["action", "status"]
};

export default {
  name: "char-cafe",
  aliases: ["charcafe"],
  description: "Char Cafe (API ai)",
  example: "char-cafe",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
