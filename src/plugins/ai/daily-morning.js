// @generated wudysoft-api — /api/ai/daily-morning (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/daily-morning","name":"daily-morning","params":["mode"],"required":["mode"],"primary":"mode","image":null,"title":"Daily Morning","kind":"text","resp":["success","message","mode","error","msg","rawData","buffer"]};

export default {
  name: "daily-morning",
  aliases: ["dailymorning"],
  description: "Daily Morning (API ai)",
  example: "daily-morning <mode>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
