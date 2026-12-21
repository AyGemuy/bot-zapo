// @generated wudysoft-api — /api/ai/txt-2-prompt/refine
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/txt-2-prompt/refine","name":"txt2prompt-refine","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Txt 2 Prompt Refine","kind":"data","resp":["result"]};

export default {
  name: "txt2prompt-refine",
  aliases: ["txt2promptrefine","txt-2-prompt-refine"],
  description: "Txt 2 Prompt Refine (API ai)",
  example: "txt2prompt-refine <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
