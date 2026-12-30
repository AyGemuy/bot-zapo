// @generated wudysoft-api — /api/ai/aoi (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/aoi","name":"aoi","params":["prompt","mode"],"required":["prompt"],"primary":"prompt","image":null,"title":"Aoi","resp":["success","error","buffer","contentType"],"defaults":{"mode":"chat"}};

export default {
  name: "aoi",
  aliases: [],
  description: "Aoi (API ai)",
  example: "aoi",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
