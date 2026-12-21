// @generated wudysoft-api — /api/tools/mapbox
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/mapbox","name":"mapbox","params":["lon","lat","token","style"],"required":[],"primary":null,"image":null,"title":"Mapbox","kind":"image"};

export default {
  name: "mapbox",
  aliases: [],
  description: "Mapbox (API tools)",
  example: "mapbox",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
