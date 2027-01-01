// @generated wudysoft-api — /api/ai/image/cococlip (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/image/cococlip","name":"image-cococlip","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Image Cococlip"};

export default {
  name: "image-cococlip",
  aliases: ["imagecococlip"],
  description: "Image Cococlip (API ai)",
  example: "image-cococlip <url>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
