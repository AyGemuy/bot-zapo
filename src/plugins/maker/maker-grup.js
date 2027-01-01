// @generated wudysoft-api — /api/maker/grup (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/grup","name":"maker-grup","versions":[1],"params":[],"required":[],"primary":null,"image":null,"title":"Grup"};

export default {
  name: "maker-grup",
  aliases: ["makergrup"],
  description: "Grup (API maker) · 1 versi",
  example: "maker-grup --v 1",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
