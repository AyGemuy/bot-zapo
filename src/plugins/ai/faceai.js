// @generated wudysoft-api — /api/ai/faceai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/faceai","name":"faceai","params":["action","state"],"required":["action"],"actions":["generate","status"],"options":{"action":["generate","status"]},"primary":null,"image":null,"title":"Faceai","resp":["status","action"]};

export default {
  name: "faceai",
  aliases: [],
  description: "Faceai (API ai)",
  example: "faceai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
