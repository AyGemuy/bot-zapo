// @generated wudysoft-api — /api/canvas/canvafy/security (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"canvas/canvafy/security","name":"canvafy-security","params":[],"required":[],"primary":null,"image":null,"title":"Canvafy Security"};

export default {
  name: "canvafy-security",
  aliases: ["canvafysecurity"],
  description: "Canvafy Security (API canvas)",
  example: "canvafy-security",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
