// @generated wudysoft-api — /api/canvas/canvafy/top
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"canvas/canvafy/top","name":"canvafy-top","params":[],"required":[],"primary":null,"image":null,"title":"Canvafy Top","kind":"image"};

export default {
  name: "canvafy-top",
  aliases: ["canvafytop"],
  description: "Canvafy Top (API canvas)",
  example: "canvafy-top",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
