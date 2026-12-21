// @generated wudysoft-api — /api/info/super-sus (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"info/super-sus","name":"super-sus","params":["action"],"required":["action"],"actions":["profile","player","lookup","stalk","avatar","news","events","all_news","all_events","news_detail","videos","site_info","basic_data","pictures","roles","version_notices","constants"],"options":{"action":["profile","player","lookup","stalk","avatar","news","events","all_news","all_events","news_detail","videos","site_info","basic_data","pictures","roles","version_notices","constants"]},"primary":null,"image":null,"title":"Super Sus","resp":["action"]};

export default {
  name: "super-sus",
  aliases: ["supersus"],
  description: "Super Sus (API info)",
  example: "super-sus",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
