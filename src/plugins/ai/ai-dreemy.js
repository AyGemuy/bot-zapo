// @generated wudysoft-api — /api/ai/dreemy (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/dreemy","name":"ai-dreemy","params":["action","state","mode","prompt","image","id","ids","resultIds","jobIds","keyword","word","page_no","page","page_size","sort_column","sort_type","category","scene"],"required":["action"],"actions":["generate","status","search","videos"],"options":{"action":["generate","status","search","videos"]},"primary":"prompt","image":"image","title":"Dreemy"};

export default {
  name: "ai-dreemy",
  aliases: ["aidreemy"],
  description: "Dreemy (API ai)",
  example: "ai-dreemy <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
