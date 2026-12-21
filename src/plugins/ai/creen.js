// @generated wudysoft-api — /api/ai/creen (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/creen","name":"creen","params":["action","token"],"required":["action"],"actions":["create","status"],"options":{"action":["create","status"]},"primary":null,"image":null,"title":"Creen","resp":["status","action"]};

export default {
  name: "creen",
  aliases: [],
  description: "Creen (API ai)",
  example: "creen",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
