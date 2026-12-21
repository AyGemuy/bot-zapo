// @generated wudysoft-api — /api/ai/linang-data
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/linang-data","name":"linangdata","params":["action","prompt","imageUrl"],"required":[],"actions":["generate","chatgpt","restore","remove","revive"],"primary":"prompt","image":"imageUrl","title":"Linang Data","kind":"image","resp":["result"]};

export default {
  name: "linangdata",
  aliases: ["linang-data"],
  description: "Linang Data (API ai)",
  example: "linangdata <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
