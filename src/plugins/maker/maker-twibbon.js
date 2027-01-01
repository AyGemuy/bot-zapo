// @generated wudysoft-api — /api/maker/twibbon (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/twibbon","name":"maker-twibbon","versions":[1],"params":[],"required":[],"primary":null,"image":null,"title":"Twibbon"};

export default {
  name: "maker-twibbon",
  aliases: ["makertwibbon"],
  description: "Twibbon (API maker) · 1 versi",
  example: "maker-twibbon --v 1",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
