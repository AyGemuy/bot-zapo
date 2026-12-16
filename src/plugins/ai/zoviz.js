// @generated wudysoft-api — /api/ai/zoviz (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/zoviz",
  name: "zoviz",
  params: ["action"],
  required: ["action"],
  actions: ["register", "me", "txt2img", "upscale", "removebg", "list_key", "del_key"],
  primary: null,
  image: null,
  title: "Zoviz"
};

export default {
  name: "zoviz",
  aliases: [],
  description: "Zoviz (API ai)",
  example: "zoviz",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
