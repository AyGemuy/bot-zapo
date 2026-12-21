// @generated wudysoft-api — /api/random/video
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"random/video","name":"random-video","versions":[1],"v":{"1":{"params":[],"required":[],"kind":"data","resp":["result"]}},"params":[],"required":[],"primary":null,"image":null,"title":"Video","kind":"data","resp":["result"]};

export default {
  name: "random-video",
  aliases: ["randomvideo"],
  description: "Video (API random) · 1 versi",
  example: "random-video --v 1",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
