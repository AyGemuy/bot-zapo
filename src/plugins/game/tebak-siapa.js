// @generated wudysoft-api — /api/game/siapakah-aku (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"game/siapakah-aku","name":"tebak-siapa","params":[],"required":[],"method":"get","primary":null,"image":null,"title":"Siapakah Aku"};

export default {
  name: "tebak-siapa",
  aliases: ["tebaksiapa","siapakah-aku", "siapakahaku"],
  description: "Siapakah Aku (API game)",
  example: "tebak-siapa",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
