// @generated wudysoft-api — /api/canvas/canvafy/ship (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"canvas/canvafy/ship","name":"canvafy-ship","params":[],"required":[],"primary":null,"image":null,"title":"Canvafy Ship"};

export default {
  name: "canvafy-ship",
  aliases: ["canvafyship"],
  description: "Canvafy Ship (API canvas)",
  example: "canvafy-ship",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
