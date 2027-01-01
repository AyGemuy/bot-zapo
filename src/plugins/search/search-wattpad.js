// @generated wudysoft-api — /api/search/wattpad (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/wattpad","name":"search-wattpad","params":["action","id","query","limit","offset","mature","language"],"required":[],"primary":"query","image":null,"title":"Wattpad"};

export default {
  name: "search-wattpad",
  aliases: ["searchwattpad"],
  description: "Wattpad (API search)",
  example: "search-wattpad <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
