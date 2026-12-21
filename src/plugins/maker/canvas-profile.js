// @generated wudysoft-api — /api/canvas/profile
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"canvas/profile","name":"canvas-profile","params":[],"required":[],"primary":null,"image":null,"title":"Profile","kind":"image"};

export default {
  name: "canvas-profile",
  aliases: ["canvasprofile"],
  description: "Profile (API canvas)",
  example: "canvas-profile",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
