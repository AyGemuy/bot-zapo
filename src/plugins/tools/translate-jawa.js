// @generated wudysoft-api — /api/tools/translate/jawa (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/translate/jawa","name":"translate-jawa","params":["text"],"required":["text"],"primary":"text","image":null,"title":"Translate Jawa"};

export default {
  name: "translate-jawa",
  aliases: ["translatejawa"],
  description: "Translate Jawa (API tools)",
  example: "translate-jawa <text>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
