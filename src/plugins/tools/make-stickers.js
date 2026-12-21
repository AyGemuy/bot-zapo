// @generated wudysoft-api — /api/tools/make-stickers (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/make-stickers","name":"make-stickers","params":["action"],"required":[],"primary":null,"image":null,"title":"Make Stickers"};

export default {
  name: "make-stickers",
  aliases: ["makestickers"],
  description: "Make Stickers (API tools)",
  example: "make-stickers",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
