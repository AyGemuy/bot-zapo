// @generated wudysoft-api — /api/canvas/canvafy/rank (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"canvas/canvafy/rank","name":"canvafy-rank","params":[],"required":[],"primary":null,"image":null,"title":"Canvafy Rank"};

export default {
  name: "canvafy-rank",
  aliases: ["canvafyrank"],
  description: "Canvafy Rank (API canvas)",
  example: "canvafy-rank",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
