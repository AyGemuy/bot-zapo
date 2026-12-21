// @generated wudysoft-api — /api/info/arti-kata (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"info/arti-kata","name":"other-artikata","params":["text"],"required":[],"primary":"text","image":null,"title":"Arti Kata"};

export default {
  name: "other-artikata",
  aliases: ["otherartikata","arti-kata"],
  description: "Arti Kata (API info)",
  example: "other-artikata <text>",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
