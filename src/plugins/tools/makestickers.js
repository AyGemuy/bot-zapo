// @generated wudysoft-api — /api/tools/make-stickers (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/make-stickers","name":"makestickers","params":["action"],"required":[],"actions":["search","detail","create"],"primary":null,"image":null,"title":"Make Stickers"};

export default {
  name: "makestickers",
  aliases: ["make-stickers"],
  description: "Make Stickers (API tools)",
  example: "makestickers",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
