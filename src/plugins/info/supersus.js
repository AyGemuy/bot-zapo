// @generated wudysoft-api — /api/info/super-sus (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"info/super-sus","name":"supersus","params":["action","space_id","spaceId","id","uid","head_file","headFile","file","htmlfile","html_file"],"required":["action"],"actions":["profile","player","lookup","stalk","avatar","news","events","all_news","all_events","news_detail","videos","site_info","basic_data","pictures","roles","version_notices","constants"],"primary":"id","image":null,"title":"Super Sus","resp":["action"]};

export default {
  name: "supersus",
  aliases: ["super-sus"],
  description: "Super Sus (API info)",
  example: "supersus <id>",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
