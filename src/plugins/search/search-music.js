// @generated wudysoft-api — /api/search/music (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/music","name":"search-music","params":["action","keywords","type","limit","timestamp","id","bitrate"],"required":[],"actions":["search","detail","url"],"options":{"action":["search","detail","url"]},"primary":"id","image":null,"title":"Music"};

export default {
  name: "search-music",
  aliases: ["searchmusic"],
  description: "Music (API search)",
  example: "search-music <id>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
