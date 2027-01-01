// @generated wudysoft-api — /api/canvas/canvafy/filter (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"canvas/canvafy/filter","name":"canvafy-filter","params":[],"required":[],"primary":null,"image":null,"title":"Canvafy Filter"};

export default {
  name: "canvafy-filter",
  aliases: [],
  description: "Canvafy Filter (API canvas)",
  example: "canvafy-filter",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
