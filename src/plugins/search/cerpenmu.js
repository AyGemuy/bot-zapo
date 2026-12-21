// @generated wudysoft-api — /api/search/cerpen-mu (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/cerpen-mu","name":"cerpenmu","params":["action","query"],"required":[],"primary":"query","image":null,"title":"Cerpen Mu"};

export default {
  name: "cerpenmu",
  aliases: ["cerpen-mu"],
  description: "Cerpen Mu (API search)",
  example: "cerpenmu <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
