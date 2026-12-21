// @generated wudysoft-api — /api/ai/palm (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/palm","name":"palm","versions":[1],"v":{"1":{"params":["prompt"],"required":["prompt"]}},"params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Palm"};

export default {
  name: "palm",
  aliases: [],
  description: "Palm (API ai) · 1 versi",
  example: "palm <prompt> --v 1",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
