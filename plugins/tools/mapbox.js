// @generated wudysoft-api — /api/tools/mapbox (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/mapbox",
  name: "mapbox",
  params: ["lon", "lat", "token", "style"],
  required: [],
  primary: null,
  image: null,
  title: "Mapbox"
};

export default {
  name: "mapbox",
  aliases: [],
  description: "Mapbox (API tools)",
  example: "mapbox",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
