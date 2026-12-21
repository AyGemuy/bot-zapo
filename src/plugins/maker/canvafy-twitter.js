// @generated wudysoft-api — /api/canvas/canvafy/twitter
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"canvas/canvafy/twitter","name":"canvafy-twitter","params":[],"required":[],"primary":null,"image":null,"title":"Canvafy Twitter","kind":"image"};

export default {
  name: "canvafy-twitter",
  aliases: ["canvafytwitter"],
  description: "Canvafy Twitter (API canvas)",
  example: "canvafy-twitter",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
