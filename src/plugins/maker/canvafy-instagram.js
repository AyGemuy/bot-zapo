// @generated wudysoft-api — /api/canvas/canvafy/instagram (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"canvas/canvafy/instagram","name":"canvafy-instagram","params":[],"required":[],"primary":null,"image":null,"title":"Canvafy Instagram"};

export default {
  name: "canvafy-instagram",
  aliases: ["canvafyinstagram"],
  description: "Canvafy Instagram (API canvas)",
  example: "canvafy-instagram",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
