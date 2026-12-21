// @generated wudysoft-api — /api/film/play-pilot (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/play-pilot","name":"play-pilot","params":["action","playlistId","query","sids"],"required":["action"],"actions":["browse","notifications","trailers","playlists","most_watchlisted","playlist_detail","latest_rated","profiles","boost","search","title_detail","profile"],"options":{"action":["browse","notifications","trailers","playlists","most_watchlisted","playlist_detail","latest_rated","profiles","boost","search","title_detail","profile"]},"primary":"query","image":null,"title":"Play Pilot","resp":["success","action","timestamp"]};

export default {
  name: "play-pilot",
  aliases: ["playpilot"],
  description: "Play Pilot (API film)",
  example: "play-pilot <query>",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
