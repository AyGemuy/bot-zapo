// @generated wudysoft-api — /api/ai/nowtech
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/nowtech","name":"nowtech","params":["action","prompt"],"required":["action"],"actions":["chat","art"],"options":{"action":["chat","art"]},"primary":"prompt","image":null,"title":"Nowtech","kind":"data","resp":["result"]};

export default {
  name: "nowtech",
  aliases: [],
  description: "Nowtech (API ai)",
  example: "nowtech <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
