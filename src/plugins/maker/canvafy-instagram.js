// @generated wudysoft-api — /api/canvas/canvafy/instagram
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"canvas/canvafy/instagram","name":"canvafy-instagram","params":[],"required":[],"primary":null,"image":null,"title":"Canvafy Instagram","kind":"image"};

export default {
  name: "canvafy-instagram",
  aliases: ["canvafyinstagram"],
  description: "Canvafy Instagram (API canvas)",
  example: "canvafy-instagram",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
