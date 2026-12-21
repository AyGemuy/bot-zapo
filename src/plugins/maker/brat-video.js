// @generated wudysoft-api — /api/maker/brat/video (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/brat/video","name":"brat-video","params":["text","host"],"required":["text"],"primary":"text","image":null,"title":"Brat Video"};

export default {
  name: "brat-video",
  aliases: [],
  description: "Brat Video (API maker)",
  example: "brat-video <text>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
