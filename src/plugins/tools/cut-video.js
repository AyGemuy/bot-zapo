// @generated wudysoft-api — /api/tools/cut-video
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/cut-video","name":"cut-video","params":["link","start","end"],"required":["link","start","end"],"primary":"link","image":null,"title":"Cut Video","kind":"video"};

export default {
  name: "cut-video",
  aliases: ["cutvideo"],
  description: "Cut Video (API tools)",
  example: "cut-video <link>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
