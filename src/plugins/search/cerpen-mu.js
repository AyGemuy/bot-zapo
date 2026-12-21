// @generated wudysoft-api — /api/search/cerpen-mu (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/cerpen-mu","name":"cerpen-mu","params":["action","query"],"required":[],"primary":"query","image":null,"title":"Cerpen Mu"};

export default {
  name: "cerpen-mu",
  aliases: ["cerpenmu"],
  description: "Cerpen Mu (API search)",
  example: "cerpen-mu <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
