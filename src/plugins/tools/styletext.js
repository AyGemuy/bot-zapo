// @generated wudysoft-api — /api/tools/style-text (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/style-text","name":"styletext","params":["text"],"required":["text"],"primary":"text","image":null,"title":"Style Text"};

export default {
  name: "styletext",
  aliases: ["style-text"],
  description: "Style Text (API tools)",
  example: "styletext <text>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
