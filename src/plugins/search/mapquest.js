// @generated wudysoft-api — /api/search/map-quest (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/map-quest","name":"mapquest","params":["action","q","lat","lng","fromLat","fromLng","toLat","toLng","id"],"required":["action"],"actions":["locate","search","suggest","reverse","route","place","info"],"primary":"q","image":null,"title":"Map Quest"};

export default {
  name: "mapquest",
  aliases: ["map-quest"],
  description: "Map Quest (API search)",
  example: "mapquest <q>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
