// @generated wudysoft-api — /api/ai/appzone-ai
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/appzone-ai","name":"appzone-ai","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Appzone Ai","kind":"data","resp":["status","result","chunks"]};

export default {
  name: "appzone-ai",
  aliases: [],
  description: "Appzone Ai (API ai)",
  example: "appzone-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
