// @generated wudysoft-api — /api/ai/music/lyrics
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/music/lyrics","name":"music-lyrics","versions":[1,2,3,4,5,6,7,8,9,10,11,12],"params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Music Lyrics","kind":"text","resp":["success","result","details","status","error","lyrics","raw","config","metadata"]};

export default {
  name: "music-lyrics",
  aliases: ["musiclyrics"],
  description: "Music Lyrics (API ai) · 12 versi",
  example: "music-lyrics <prompt> --v 12",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
