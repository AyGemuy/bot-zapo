// @generated wudysoft-api — /api/ai/yolly (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/yolly",
  name: "yolly",
  params: ["action"],
  required: ["action"],
  actions: ["register", "lyrics", "image", "video", "music", "status", "list_key", "del_key"],
  primary: null,
  image: null,
  title: "Yolly"
};

export default {
  name: "yolly",
  aliases: [],
  description: "Yolly (API ai)",
  example: "yolly",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
