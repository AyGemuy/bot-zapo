// @generated wudysoft-api — /api/ai/vidu (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/vidu",
  name: "vidu",
  params: ["action"],
  required: ["action"],
  actions: ["img2vid", "txt2vid", "character2vid", "status"],
  primary: null,
  image: null,
  title: "Vidu",
  resp: ["task_id"]
};

export default {
  name: "vidu",
  aliases: [],
  description: "Vidu (API ai)",
  example: "vidu",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
