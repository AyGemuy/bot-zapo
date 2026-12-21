// @generated wudysoft-api — /api/ai/txt-2-prompt/suno
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/txt-2-prompt/suno","name":"txt2prompt-suno","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Txt 2 Prompt Suno","kind":"data","resp":["result"]};

export default {
  name: "txt2prompt-suno",
  aliases: ["txt2promptsuno","txt-2-prompt-suno"],
  description: "Txt 2 Prompt Suno (API ai)",
  example: "txt2prompt-suno <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
