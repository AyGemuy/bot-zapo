// @generated wudysoft-api — /api/canvas/canvafy/welcomer (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"canvas/canvafy/welcomer","name":"canvafy-welcomer","params":[],"required":[],"primary":null,"image":null,"title":"Canvafy Welcomer"};

export default {
  name: "canvafy-welcomer",
  aliases: ["canvafywelcomer"],
  description: "Canvafy Welcomer (API canvas)",
  example: "canvafy-welcomer",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
