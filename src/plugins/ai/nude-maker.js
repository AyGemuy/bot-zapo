// @generated wudysoft-api — /api/ai/nude-maker (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/nude-maker","name":"nude-maker","params":["image"],"required":["image"],"primary":null,"image":"image","title":"Nude Maker"};

export default {
  name: "nude-maker",
  aliases: ["nudemaker"],
  description: "Nude Maker (API ai)",
  example: "nude-maker",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
