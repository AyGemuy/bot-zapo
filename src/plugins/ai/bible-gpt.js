// @generated wudysoft-api — /api/ai/bible-gpt
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/bible-gpt","name":"bible-gpt","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Bible Gpt","kind":"data","resp":["result"]};

export default {
  name: "bible-gpt",
  aliases: ["biblegpt"],
  description: "Bible Gpt (API ai)",
  example: "bible-gpt <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
