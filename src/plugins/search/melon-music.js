// @generated wudysoft-api — /api/search/melon-music (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/melon-music","name":"melon-music","params":["action","section","q","page","sort","songId","albumId"],"required":["action"],"actions":["songSearch","songDetail","albumDetail"],"options":{"action":["songSearch","songDetail","albumDetail"]},"primary":"q","image":null,"title":"Melon Music"};

export default {
  name: "melon-music",
  aliases: ["melonmusic"],
  description: "Melon Music (API search)",
  example: "melon-music <q>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
