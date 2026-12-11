// @generated wudysoft-api — /api/ai/screamai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/screamai",
  name: "screamai",
  params: ["action"],
  required: ["action"],
  actions: ["register", "generate", "list_key", "del_key", "status", "user_info"],
  primary: null,
  image: null,
  title: "Screamai"
};

export default {
  name: "screamai",
  aliases: [],
  description: "Screamai (API ai)",
  example: "screamai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
