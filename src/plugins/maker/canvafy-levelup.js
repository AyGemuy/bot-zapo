// @generated wudysoft-api — /api/canvas/canvafy/levelup (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"canvas/canvafy/levelup","name":"canvafy-levelup","params":[],"required":[],"primary":null,"image":null,"title":"Canvafy Levelup"};

export default {
  name: "canvafy-levelup",
  aliases: ["canvafylevelup"],
  description: "Canvafy Levelup (API canvas)",
  example: "canvafy-levelup",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
