// @generated wudysoft-api — /api/canvas/canvafy/profile
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"canvas/canvafy/profile","name":"canvafy-profile","params":[],"required":[],"primary":null,"image":null,"title":"Canvafy Profile","kind":"image"};

export default {
  name: "canvafy-profile",
  aliases: ["canvafyprofile"],
  description: "Canvafy Profile (API canvas)",
  example: "canvafy-profile",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
