// @generated wudysoft-api — /api/anime/jimov (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/jimov","name":"jimov","params":["provider","action","name","episode","title","cid","number","lang","num"],"required":["provider","action"],"options":{"provider":["animeflv","animelatinohd","monoschinos","inmanga","mangareader","manganelo","tioanime"]},"primary":"provider","image":null,"title":"Jimov"};

export default {
  name: "jimov",
  aliases: [],
  description: "Jimov (API anime)",
  example: "jimov <provider>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
