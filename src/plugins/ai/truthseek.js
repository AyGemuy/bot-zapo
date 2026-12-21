// @generated wudysoft-api — /api/ai/truth-seek (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/truth-seek","name":"truthseek","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Truth Seek"};

export default {
  name: "truthseek",
  aliases: ["truth-seek"],
  description: "Truth Seek (API ai)",
  example: "truthseek <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
