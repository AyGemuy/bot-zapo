// @generated wudysoft-api — /api/maker/cool-text/search (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/cool-text/search","name":"cooltext-search","params":["query"],"required":["query"],"primary":"query","image":null,"title":"Cool Text Search"};

export default {
  name: "cooltext-search",
  aliases: ["cooltextsearch","cool-text-search"],
  description: "Cool Text Search (API maker)",
  example: "cooltext-search <query>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
