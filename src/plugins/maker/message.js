// @generated wudysoft-api — /api/maker/message (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/message","name":"message","params":["text"],"required":["text"],"primary":"text","image":null,"title":"Message"};

export default {
  name: "message",
  aliases: [],
  description: "Message (API maker)",
  example: "message <text>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
