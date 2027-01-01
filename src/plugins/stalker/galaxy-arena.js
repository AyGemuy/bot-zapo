// @generated wudysoft-api — /api/stalker/galaxy-arena (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"stalker/galaxy-arena","name":"galaxy-arena","params":["action","statistic","limit","device_id","deviceId"],"required":["action"],"actions":["stalk","search_player","leaderboard","around_player","title_data","catalog","server_time","guest"],"options":{"action":["stalk","search_player","leaderboard","around_player","title_data","catalog","server_time","guest"]},"primary":null,"image":null,"title":"Galaxy Arena","resp":["action"]};

export default {
  name: "galaxy-arena",
  aliases: ["galaxyarena"],
  description: "Galaxy Arena (API stalker)",
  example: "galaxy-arena",
  category: "Stalker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
