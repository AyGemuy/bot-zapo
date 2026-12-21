// @generated wudysoft-api — /api/ai/lalals
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/lalals","name":"lalals","params":["action"],"required":["action"],"actions":["search","projects","music","voice","tts"],"options":{"action":["search","projects","music","voice","tts"]},"primary":null,"image":null,"title":"Lalals","kind":"data","resp":["success","result"]};

export default {
  name: "lalals",
  aliases: [],
  description: "Lalals (API ai)",
  example: "lalals",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
