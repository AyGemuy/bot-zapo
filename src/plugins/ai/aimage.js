// @generated wudysoft-api — /api/ai/aimage (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aimage",
  name: "aimage",
  params: ["action"],
  required: ["action"],
  actions: ["register", "login", "generate", "status", "list_key", "del_key", "user_info"],
  primary: null,
  image: null,
  title: "Aimage"
};

export default {
  name: "aimage",
  aliases: [],
  description: "Aimage (API ai)",
  example: "aimage",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
