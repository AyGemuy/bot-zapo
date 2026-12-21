// @generated wudysoft-api — /api/maker/cool-text/search (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/cool-text/search","name":"cool-text-search","params":["query"],"required":["query"],"primary":"query","image":null,"title":"Cool Text Search"};

export default {
  name: "cool-text-search",
  aliases: ["cooltextsearch"],
  description: "Cool Text Search (API maker)",
  example: "cool-text-search <query>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
