// @generated wudysoft-api — /api/ai/txt2prompt/ai-song (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2prompt/ai-song",
  name: "txt2prompt-ai-song",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Txt2prompt Ai Song"
};

export default {
  name: "txt2prompt-ai-song",
  aliases: ["txt2promptaisong"],
  description: "Txt2prompt Ai Song (API ai)",
  example: "txt2prompt-ai-song <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
