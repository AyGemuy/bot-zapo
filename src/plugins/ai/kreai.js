// @generated wudysoft-api — /api/ai/kreai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/kreai","name":"kreai","params":["action","prompt","state"],"required":["action"],"actions":["gen","generate","list","status"],"options":{"action":["gen","generate","list","status"]},"primary":"prompt","image":null,"title":"Kreai","resp":["status","action"]};

export default {
  name: "kreai",
  aliases: [],
  description: "Kreai (API ai)",
  example: "kreai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
