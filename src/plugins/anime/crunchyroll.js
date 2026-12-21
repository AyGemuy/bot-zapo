// @generated wudysoft-api — /api/anime/crunchyroll (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/crunchyroll","name":"crunchyroll","params":["action","username","password","refresh_token","profile_data","profile_id","q","series_id","guid","season_id","episode_id","account_id","content_ids","playhead_data","content_id","list_id","cookies","video_id","media_id"],"required":["action"],"actions":["login","refresh","profile","profiles","set_profile","switch_profile","search","tags","browse","rating","seasons","categories","up_next"],"options":{"action":["login","refresh","profile","profiles","set_profile","switch_profile","search","tags","browse","rating","seasons","categories","up_next"]},"primary":"q","image":null,"title":"Crunchyroll"};

export default {
  name: "crunchyroll",
  aliases: [],
  description: "Crunchyroll (API anime)",
  example: "crunchyroll <q>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
