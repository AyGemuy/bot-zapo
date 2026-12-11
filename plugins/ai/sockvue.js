// @generated wudysoft-api — /api/ai/sockvue (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/sockvue",
  name: "sockvue",
  params: ["action"],
  required: ["action"],
  actions: ["register", "generate", "list_key", "del_key"],
  primary: null,
  image: null,
  title: "Sockvue"
};

export default {
  name: "sockvue",
  aliases: [],
  description: "Sockvue (API ai)",
  example: "sockvue",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
