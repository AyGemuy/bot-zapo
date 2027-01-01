// @generated wudysoft-api — /api/ai/kaze
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/kaze","name":"ai-kaze","versions":[1,2],"params":["prompt","imageUrl","mode","refreshToken"],"required":[],"primary":"prompt","image":"imageUrl","title":"Kaze","kind":"data","resp":["status","result","chunks","token","session"]};

export default {
  name: "ai-kaze",
  aliases: ["aikaze"],
  description: "Kaze (API ai) · 2 versi",
  example: "ai-kaze <prompt> --v 2",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
