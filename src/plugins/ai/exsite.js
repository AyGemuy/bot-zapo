// @generated wudysoft-api — /api/ai/exsite (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/exsite",
  name: "exsite",
  params: ["action"],
  required: ["action"],
  actions: ["register", "login", "generate", "status", "list_key", "del_key"],
  primary: null,
  image: null,
  title: "Exsite"
};

export default {
  name: "exsite",
  aliases: [],
  description: "Exsite (API ai)",
  example: "exsite",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
