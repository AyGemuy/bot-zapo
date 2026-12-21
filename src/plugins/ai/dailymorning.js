// @generated wudysoft-api — /api/ai/daily-morning
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/daily-morning","name":"dailymorning","params":["mode"],"required":["mode"],"primary":"mode","image":null,"title":"Daily Morning","kind":"image","resp":["success","message","mode","error","msg","rawData","buffer"]};

export default {
  name: "dailymorning",
  aliases: ["daily-morning"],
  description: "Daily Morning (API ai)",
  example: "dailymorning <mode>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
