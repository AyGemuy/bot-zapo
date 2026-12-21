// @generated wudysoft-api — /api/ai/power-brain (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/power-brain","name":"power-brain","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Power Brain"};

export default {
  name: "power-brain",
  aliases: ["powerbrain"],
  description: "Power Brain (API ai)",
  example: "power-brain <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
