// @generated wudysoft-api — /api/maker/sologo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/sologo","name":"maker-sologo","params":["title"],"required":["title"],"primary":"title","image":null,"title":"Sologo","resp":["session_id","logos"]};

export default {
  name: "maker-sologo",
  aliases: ["makersologo"],
  description: "Sologo (API maker)",
  example: "maker-sologo <title>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
