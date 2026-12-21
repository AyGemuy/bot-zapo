// @generated wudysoft-api — /api/ai/alisia
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/alisia","name":"alisia","params":["query","session_id","prompt"],"required":[],"primary":"prompt","image":null,"title":"Alisia","kind":"data","resp":["result"]};

export default {
  name: "alisia",
  aliases: [],
  description: "Alisia (API ai)",
  example: "alisia <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
