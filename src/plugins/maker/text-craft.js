// @generated wudysoft-api — /api/maker/text-craft (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/text-craft","name":"text-craft","params":["text","text2","text3"],"required":[],"primary":"text","image":null,"title":"Text Craft"};

export default {
  name: "text-craft",
  aliases: ["textcraft"],
  description: "Text Craft (API maker)",
  example: "text-craft <text>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
