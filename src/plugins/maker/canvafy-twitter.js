// @generated wudysoft-api — /api/canvas/canvafy/twitter (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"canvas/canvafy/twitter","name":"canvafy-twitter","params":[],"required":[],"primary":null,"image":null,"title":"Canvafy Twitter"};

export default {
  name: "canvafy-twitter",
  aliases: ["canvafytwitter"],
  description: "Canvafy Twitter (API canvas)",
  example: "canvafy-twitter",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
