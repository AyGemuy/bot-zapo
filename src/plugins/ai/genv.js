// @generated wudysoft-api — /api/ai/genv (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/genv","name":"genv","params":["action","id","code","uuid","reason"],"required":["action"],"actions":["profile","history","status","delete","redeem","report","generate"],"options":{"action":["profile","history","status","delete","redeem","report","generate"]},"primary":"id","image":null,"title":"Genv","resp":["action"]};

export default {
  name: "genv",
  aliases: [],
  description: "Genv (API ai)",
  example: "genv <id>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
