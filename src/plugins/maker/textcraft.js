// @generated wudysoft-api — /api/maker/text-craft (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/text-craft","name":"textcraft","params":["text","text2","text3"],"required":[],"primary":"text","image":null,"title":"Text Craft"};

export default {
  name: "textcraft",
  aliases: ["text-craft"],
  description: "Text Craft (API maker)",
  example: "textcraft <text>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
