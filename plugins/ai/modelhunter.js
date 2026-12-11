// @generated wudysoft-api — /api/ai/modelhunter (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/modelhunter",
  name: "modelhunter",
  params: ["action"],
  required: ["action"],
  actions: ["create", "image", "video", "status"],
  primary: null,
  image: null,
  title: "Modelhunter",
  resp: ["status", "action"]
};

export default {
  name: "modelhunter",
  aliases: [],
  description: "Modelhunter (API ai)",
  example: "modelhunter",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
