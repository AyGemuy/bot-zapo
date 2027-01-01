// @generated wudysoft-api — /api/tools/sinonim (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/sinonim","name":"tools-sinonim","params":["text"],"required":["text"],"primary":"text","image":null,"title":"Sinonim"};

export default {
  name: "tools-sinonim",
  aliases: ["toolssinonim"],
  description: "Sinonim (API tools)",
  example: "tools-sinonim <text>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
