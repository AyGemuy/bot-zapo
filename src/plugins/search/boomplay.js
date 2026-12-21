// @generated wudysoft-api — /api/search/boomplay
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/boomplay","name":"boomplay","params":["action"],"required":["action"],"actions":["resource_addr","items","gen_playlist","musics","music_home","rec_cols","slides","trend_home","lyric","position_list","detail","sync_music","down_success","pre_download"],"options":{"action":["resource_addr","items","gen_playlist","musics","music_home","rec_cols","slides","trend_home","lyric","position_list","detail","sync_music","down_success","pre_download"]},"primary":null,"image":null,"title":"Boomplay","kind":"data","resp":["status","action","data"]};

export default {
  name: "boomplay",
  aliases: [],
  description: "Boomplay (API search)",
  example: "boomplay",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
