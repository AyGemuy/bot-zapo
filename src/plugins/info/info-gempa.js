// @generated wudysoft-api — /api/info/gempa (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"info/gempa","name":"info-gempa","params":["type"],"required":[],"primary":null,"image":null,"title":"Gempa"};

export default {
  name: "info-gempa",
  aliases: [],
  description: "Gempa (API info)",
  example: "info-gempa",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
