// @generated wudysoft-api — /api/stalker/crash-of-cars (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"stalker/crash-of-cars","name":"crash-of-cars","params":["action","board","region","custom_id","customId"],"required":["action"],"actions":["rank","player_rank","stalk","search","parse_badge","vehicles","skins","maps","modes","powerups","badges","boards","title_data","title_news","catalog","server_info","login"],"options":{"action":["rank","player_rank","stalk","search","parse_badge","vehicles","skins","maps","modes","powerups","badges","boards","title_data","title_news","catalog","server_info","login"]},"primary":null,"image":null,"title":"Crash Of Cars","resp":["action"]};

export default {
  name: "crash-of-cars",
  aliases: ["crashofcars"],
  description: "Crash Of Cars (API stalker)",
  example: "crash-of-cars",
  category: "Stalker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
