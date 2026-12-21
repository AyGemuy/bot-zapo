// @generated wudysoft-api — /api/search/jkt48 (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/jkt48","name":"jkt48","params":["action","url"],"required":[],"actions":["latest-news","events","members","news-list","calendar","member-detail"],"primary":"url","image":null,"title":"Jkt48","resp":["name","birthdate","bloodType","horoscope","height","nickname","twitter","instagram","tiktok"]};

export default {
  name: "jkt48",
  aliases: [],
  description: "Jkt48 (API search)",
  example: "jkt48 <url>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
