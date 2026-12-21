// @generated wudysoft-api — /api/ai/pixel-cut (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/pixel-cut","name":"pixel-cut","params":["mode"],"required":["mode"],"primary":"mode","image":null,"title":"Pixel Cut"};

export default {
  name: "pixel-cut",
  aliases: ["pixelcut"],
  description: "Pixel Cut (API ai)",
  example: "pixel-cut <mode>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
