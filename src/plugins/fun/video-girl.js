// @generated wudysoft-api — /api/random/video/girl
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"random/video/girl","name":"video-girl","params":[],"required":[],"method":"get","primary":null,"image":null,"title":"Video Girl","kind":"video"};

export default {
  name: "video-girl",
  aliases: ["videogirl"],
  description: "Video Girl (API random)",
  example: "video-girl",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
