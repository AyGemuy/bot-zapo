// @generated wudysoft-api — /api/ai/txt-2-prompt/ai-song (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/txt-2-prompt/ai-song","name":"txt-2-prompt-ai-song","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Txt 2 Prompt Ai Song"};

export default {
  name: "txt-2-prompt-ai-song",
  aliases: ["txt2promptaisong"],
  description: "Txt 2 Prompt Ai Song (API ai)",
  example: "txt-2-prompt-ai-song <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
