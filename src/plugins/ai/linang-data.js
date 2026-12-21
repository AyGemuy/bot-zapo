// @generated wudysoft-api — /api/ai/linang-data
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/linang-data","name":"linang-data","params":["action"],"required":[],"primary":null,"image":null,"title":"Linang Data","kind":"data","resp":["result"]};

export default {
  name: "linang-data",
  aliases: ["linangdata"],
  description: "Linang Data (API ai)",
  example: "linang-data",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
