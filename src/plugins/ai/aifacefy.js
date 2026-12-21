// @generated wudysoft-api — /api/ai/ai-facefy (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-facefy","name":"aifacefy","params":[],"required":[],"primary":null,"image":null,"title":"Ai Facefy","kind":"text","resp":["success","message","availableTypes","config"]};

export default {
  name: "aifacefy",
  aliases: ["ai-facefy"],
  description: "Ai Facefy (API ai)",
  example: "aifacefy",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
