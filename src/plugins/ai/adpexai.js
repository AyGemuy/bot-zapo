// @generated wudysoft-api — /api/ai/adpexai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/adpexai",
  name: "adpexai",
  params: ["action"],
  required: ["action"],
  actions: ["img2vid", "img2img", "txt2img", "prompt_enhance", "status"],
  primary: null,
  image: null,
  title: "Adpexai",
  resp: ["task_id"]
};

export default {
  name: "adpexai",
  aliases: [],
  description: "Adpexai (API ai)",
  example: "adpexai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
