// @generated wudysoft-api — /api/ai/thehive (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/thehive",
  name: "thehive",
  params: ["action"],
  required: ["action"],
  actions: ["register", "generate", "list_key", "profile", "del_key"],
  primary: null,
  image: null,
  title: "Thehive"
};

export default {
  name: "thehive",
  aliases: [],
  description: "Thehive (API ai)",
  example: "thehive",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
