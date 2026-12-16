// @generated wudysoft-api — /api/ai/wsup (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/wsup",
  name: "wsup",
  params: ["action"],
  required: ["action"],
  actions: ["chat", "search"],
  primary: null,
  image: null,
  title: "Wsup"
};

export default {
  name: "wsup",
  aliases: [],
  description: "Wsup (API ai)",
  example: "wsup",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
