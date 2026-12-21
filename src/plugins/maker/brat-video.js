// @generated wudysoft-api — /api/maker/brat/video
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/brat/video","name":"brat-video","params":["text","host"],"required":[],"primary":"text","image":null,"title":"Brat Video","kind":"video"};

export default {
  name: "brat-video",
  aliases: [],
  description: "Brat Video (API maker)",
  example: "brat-video <text>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
