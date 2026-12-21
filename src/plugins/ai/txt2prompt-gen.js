// @generated wudysoft-api — /api/ai/txt-2-prompt/gen (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/txt-2-prompt/gen","name":"txt2prompt-gen","params":["message","assistantMessage"],"required":[],"primary":"message","image":null,"title":"Txt 2 Prompt Gen"};

export default {
  name: "txt2prompt-gen",
  aliases: ["txt2promptgen","txt-2-prompt-gen"],
  description: "Txt 2 Prompt Gen (API ai)",
  example: "txt2prompt-gen <message>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
