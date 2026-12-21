// @generated wudysoft-api — /api/ai/gemini
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/gemini","name":"gemini","versions":[1,2,3,4,5,6,7,8,9,10],"params":["prompt","action","messages","conversation"],"required":[],"actions":["chat","image","audio","veo","imagen","models"],"options":{"action":["chat","image","audio","veo","imagen","models"]},"primary":"prompt","image":null,"title":"Gemini","kind":"data","resp":["status","result","success","error","model","messages","provider","chatId"]};

export default {
  name: "gemini",
  aliases: [],
  description: "Gemini (API ai) · 10 versi",
  example: "gemini <prompt> --v 10",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
