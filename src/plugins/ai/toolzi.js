// @generated wudysoft-api — /api/ai/toolzi (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/toolzi",
  name: "toolzi",
  params: ["action"],
  required: [],
  actions: ["suno", "status", "lyrics", "txt2img"],
  primary: null,
  image: null,
  title: "Toolzi"
};

export default {
  name: "toolzi",
  aliases: [],
  description: "Toolzi (API ai)",
  example: "toolzi",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
