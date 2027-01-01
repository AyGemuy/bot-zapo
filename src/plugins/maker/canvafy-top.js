// @generated wudysoft-api — /api/canvas/canvafy/top (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"canvas/canvafy/top","name":"canvafy-top","params":[],"required":[],"primary":null,"image":null,"title":"Canvafy Top"};

export default {
  name: "canvafy-top",
  aliases: ["canvafytop"],
  description: "Canvafy Top (API canvas)",
  example: "canvafy-top",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
