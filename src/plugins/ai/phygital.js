// @generated wudysoft-api — /api/ai/phygital (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/phygital","name":"phygital","params":["action","prompt"],"required":["action"],"actions":["credits","models","generate"],"options":{"action":["credits","models","generate"]},"primary":"prompt","image":null,"title":"Phygital","resp":["status","action"]};

export default {
  name: "phygital",
  aliases: [],
  description: "Phygital (API ai)",
  example: "phygital <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
