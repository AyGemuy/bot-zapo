// @generated wudysoft-api — /api/ai/bing/image (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/bing/image","name":"bing-image","versions":[1],"v":{"1":{"params":["prompt","cookie"],"required":[]}},"params":["prompt","cookie"],"required":[],"primary":"prompt","image":null,"title":"Bing Image"};

export default {
  name: "bing-image",
  aliases: ["bingimage"],
  description: "Bing Image (API ai) · 1 versi",
  example: "bing-image <prompt> --v 1",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
