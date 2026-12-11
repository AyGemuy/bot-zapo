// @generated wudysoft-api — /api/ai/soar2 (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/soar2",
  name: "soar2",
  params: ["action"],
  required: ["action"],
  actions: ["register", "video", "status", "userInfo", "list_key", "del_key"],
  primary: null,
  image: null,
  title: "Soar2"
};

export default {
  name: "soar2",
  aliases: [],
  description: "Soar2 (API ai)",
  example: "soar2",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
