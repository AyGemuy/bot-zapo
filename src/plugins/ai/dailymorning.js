// @generated wudysoft-api — /api/ai/dailymorning (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/dailymorning",
  name: "dailymorning",
  params: ["mode"],
  required: ["mode"],
  primary: "mode",
  image: null,
  title: "Dailymorning",
  kind: "text",
  resp: ["success", "message", "mode", "error", "msg", "rawData", "buffer"]
};

export default {
  name: "dailymorning",
  aliases: [],
  description: "Dailymorning (API ai)",
  example: "dailymorning <mode>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
