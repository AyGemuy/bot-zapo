// @generated wudysoft-api — /api/search/map-quest (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/map-quest","name":"map-quest","params":["action","q","lat","lng","fromLat","fromLng","toLat","toLng","id"],"required":["action"],"actions":["locate","search","suggest","reverse","route","place","info"],"options":{"action":["locate","search","suggest","reverse","route","place","info"]},"primary":"q","image":null,"title":"Map Quest"};

export default {
  name: "map-quest",
  aliases: ["mapquest"],
  description: "Map Quest (API search)",
  example: "map-quest <q>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
