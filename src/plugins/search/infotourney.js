// @generated wudysoft-api — /api/search/info-tourney (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/info-tourney","name":"infotourney","params":["action","query","game","url"],"required":["action"],"actions":["search","list","detail","menu"],"primary":"query","image":null,"title":"Info Tourney","resp":["success","action"]};

export default {
  name: "infotourney",
  aliases: ["info-tourney"],
  description: "Info Tourney (API search)",
  example: "infotourney <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
