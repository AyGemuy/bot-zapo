// @generated wudysoft-api — /api/ai/txt-2-prompt/gock (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/txt-2-prompt/gock","name":"txt2prompt-gock","params":["type","prompt","model"],"required":[],"primary":"prompt","image":null,"title":"Txt 2 Prompt Gock"};

export default {
  name: "txt2prompt-gock",
  aliases: ["txt2promptgock","txt-2-prompt-gock"],
  description: "Txt 2 Prompt Gock (API ai)",
  example: "txt2prompt-gock <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
