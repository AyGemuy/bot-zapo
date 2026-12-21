// @generated wudysoft-api — /api/search/pddikti (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/pddikti","name":"pddikti","params":["action","query","type","id"],"required":["action"],"actions":["search","detail"],"options":{"action":["search","detail"]},"primary":"query","image":null,"title":"Pddikti"};

export default {
  name: "pddikti",
  aliases: [],
  description: "Pddikti (API search)",
  example: "pddikti <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
