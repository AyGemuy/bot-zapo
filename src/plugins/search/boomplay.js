// @generated wudysoft-api — /api/search/boomplay
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/boomplay",
  name: "boomplay",
  params: ["action"],
  required: ["action"],
  actions: [
    "resource_addr",
    "items",
    "gen_playlist",
    "musics",
    "music_home",
    "rec_cols",
    "slides",
    "trend_home",
    "lyric",
    "position_list",
    "detail",
    "sync_music",
    "down_success",
    "pre_download",
    "artist",
    "comments",
    "search",
    "search_associate",
    "more_explore",
    "clip_flows",
    "clip_musics",
    "artist_home1",
    "artist_home2",
    "artist_op_playlists",
    "video",
    "recommend_videos"
  ],
  primary: null,
  image: null,
  title: "Boomplay",
  kind: "data",
  resp: ["status", "action", "data"]
};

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
