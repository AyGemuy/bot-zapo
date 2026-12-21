// @generated wudysoft-api — /api/ai/lalals
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/lalals","name":"lalals","params":["action","query","prompt","lyrics","audioUrl","duration","text"],"required":["action"],"actions":["search","projects","music","voice","tts"],"primary":"prompt","image":null,"title":"Lalals","kind":"data","resp":["success","result"]};

export default {
  name: "lalals",
  aliases: [],
  description: "Lalals (API ai)",
  example: "lalals <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
