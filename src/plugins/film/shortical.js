// @generated wudysoft-api — /api/film/shortical (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/shortical","name":"shortical","params":["action","provider_token","series_id","episode_number","progress","label"],"required":["action"],"actions":["login","claims","link","series","recommend","top_recs","hero","detail","episodes","stream","progress","check_in","rewards","reward_detail","grant_reward","unlock"],"options":{"action":["login","claims","link","series","recommend","top_recs","hero","detail","episodes","stream","progress","check_in","rewards","reward_detail","grant_reward","unlock"]},"primary":null,"image":null,"title":"Shortical"};

export default {
  name: "shortical",
  aliases: [],
  description: "Shortical (API film)",
  example: "shortical",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
