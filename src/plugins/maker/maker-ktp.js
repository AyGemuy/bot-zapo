// @generated wudysoft-api — /api/maker/ktp (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/ktp","name":"maker-ktp","versions":[1],"params":[],"required":[],"primary":null,"image":null,"title":"Ktp"};

export default {
  name: "maker-ktp",
  aliases: ["makerktp"],
  description: "Ktp (API maker) · 1 versi",
  example: "maker-ktp --v 1",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
