// @generated wudysoft-api — /api/film/drama-shorts (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/drama-shorts","name":"dramashorts","params":["action","query","movie_id","episode_id"],"required":["action"],"actions":["auth","home","discover","shorts","continue","tags","trending","search","detail","episodes","recommended","stream","profile","gift_config","gift_checkin"],"primary":"query","image":null,"title":"Drama Shorts"};

export default {
  name: "dramashorts",
  aliases: ["drama-shorts"],
  description: "Drama Shorts (API film)",
  example: "dramashorts <query>",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
