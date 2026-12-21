// @generated wudysoft-api — /api/ai/deep-english
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/deep-english","name":"deep-english","params":["query","prompt","instruction"],"required":["query"],"method":"get","primary":"query","image":null,"title":"Deep English","kind":"data","resp":["result"]};

export default {
  name: "deep-english",
  aliases: ["deepenglish"],
  description: "Deep English (API ai)",
  example: "deep-english <query>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
