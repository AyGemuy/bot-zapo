// @generated wudysoft-api — /api/ai/deep-english
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/deep-english","name":"deepenglish","params":["prompt","instruction","query"],"required":["query"],"method":"get","primary":"query","image":null,"title":"Deep English","kind":"data","resp":["result"]};

export default {
  name: "deepenglish",
  aliases: ["deep-english"],
  description: "Deep English (API ai)",
  example: "deepenglish <query>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
