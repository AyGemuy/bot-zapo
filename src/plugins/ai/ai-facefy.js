// @generated wudysoft-api — /api/ai/ai-facefy (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-facefy","name":"ai-facefy","params":["prompt","type"],"required":["prompt"],"primary":"prompt","image":null,"title":"Ai Facefy","kind":"text","resp":["success","message","availableTypes","config"],"defaults":{"type":"flux-schnell"}};

export default {
  name: "ai-facefy",
  aliases: ["aifacefy"],
  description: "Ai Facefy (API ai)",
  example: "ai-facefy",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
