// @generated wudysoft-api — /api/ai/bible-gpt
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/bible-gpt","name":"biblegpt","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Bible Gpt","kind":"data","resp":["result"]};

export default {
  name: "biblegpt",
  aliases: ["bible-gpt"],
  description: "Bible Gpt (API ai)",
  example: "biblegpt <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
