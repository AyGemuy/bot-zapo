// @generated wudysoft-api — /api/film/drama-queen (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/drama-queen","name":"drama-queen","params":["action","genre","id","user_id","query","ep"],"required":["action"],"actions":["upcoming","list","by_genre","recommend","actors","detail","ep_detail","related","actor_detail","history","popular","search","filter","stats","dh_list","dh_detail","dh_popular","dh_ep","dh_search"],"options":{"action":["upcoming","list","by_genre","recommend","actors","detail","ep_detail","related","actor_detail","history","popular","search","filter","stats","dh_list","dh_detail","dh_popular","dh_ep","dh_search"]},"primary":"query","image":null,"title":"Drama Queen"};

export default {
  name: "drama-queen",
  aliases: ["dramaqueen"],
  description: "Drama Queen (API film)",
  example: "drama-queen <query>",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
