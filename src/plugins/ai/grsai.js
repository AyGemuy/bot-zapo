// @generated wudysoft-api — /api/ai/grsai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/grsai","name":"grsai","params":["action","prompt","id"],"required":["action"],"actions":["chat","draw","nano","sora","veo","flux","imagen","result"],"options":{"action":["chat","draw","nano","sora","veo","flux","imagen","result"]},"primary":"prompt","image":null,"title":"Grsai"};

export default {
  name: "grsai",
  aliases: [],
  description: "Grsai (API ai)",
  example: "grsai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
