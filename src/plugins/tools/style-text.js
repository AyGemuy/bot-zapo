// @generated wudysoft-api — /api/tools/style-text (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/style-text","name":"style-text","params":["text"],"required":["text"],"primary":"text","image":null,"title":"Style Text"};

export default {
  name: "style-text",
  aliases: ["styletext"],
  description: "Style Text (API tools)",
  example: "style-text <text>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
