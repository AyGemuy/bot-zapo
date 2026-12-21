// @generated wudysoft-api — /api/tools/txt-in-video
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/txt-in-video","name":"txt-in-video","params":["link","text1","text2"],"required":[],"primary":"link","image":null,"title":"Txt In Video","kind":"video"};

export default {
  name: "txt-in-video",
  aliases: ["txtinvideo"],
  description: "Txt In Video (API tools)",
  example: "txt-in-video <link>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
