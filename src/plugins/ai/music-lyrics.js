// @generated wudysoft-api — /api/ai/music/lyrics
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/music/lyrics","name":"music-lyrics","versions":[1,2,3,4,5,6,7,8,9,10,11,12],"v":{"1":{"params":["prompt"],"required":["prompt"]},"2":{"params":["prompt"],"required":["prompt"]},"3":{"params":["prompt"],"required":["prompt"]},"4":{"params":["prompt"],"required":["prompt"],"resp":["error"]},"5":{"params":["prompt"],"required":["prompt"],"resp":["error","status"]},"6":{"params":["prompt"],"required":["prompt"],"resp":["error","status"]},"7":{"params":["prompt"],"required":["prompt"],"resp":["error","status"]},"8":{"params":["prompt"],"required":["prompt"],"resp":["error","status"]},"9":{"params":["prompt"],"required":["prompt"],"kind":"data","resp":["success","result","metadata","status","error"]},"10":{"params":["prompt"],"required":["prompt"],"kind":"data","resp":["success","result","details","status","error"]},"11":{"params":["prompt"],"required":["prompt"],"kind":"text","resp":["success","lyrics","details","raw","error","status","config"]},"12":{"params":["prompt"],"required":["prompt"],"kind":"data","resp":["success","result","error","status","metadata"]}},"params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Music Lyrics","kind":"data","resp":["success","result","error","status","metadata"]};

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
