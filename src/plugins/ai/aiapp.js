// @generated wudysoft-api — /api/ai/aiapp
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/aiapp","name":"aiapp","params":["state","prompt","mode","modelId"],"required":[],"primary":"prompt","image":null,"title":"Aiapp","kind":"data","resp":["state","status","result","chunks","error","buffer","contentType","url"]};

export default {
  name: "aiapp",
  aliases: [],
  description: "Aiapp (API ai)",
  example: "aiapp <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
