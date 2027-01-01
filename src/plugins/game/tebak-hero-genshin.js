// @generated wudysoft-api — /api/game/tebak-hero-genshin (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"game/tebak-hero-genshin","name":"tebak-hero-genshin","params":[],"required":[],"primary":null,"image":null,"title":"Tebak Hero Genshin","kind":"text","resp":["status","quiz","message"]};

export default {
  name: "tebak-hero-genshin",
  aliases: ["tebakherogenshin"],
  description: "Tebak Hero Genshin (API game)",
  example: "tebak-hero-genshin",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
