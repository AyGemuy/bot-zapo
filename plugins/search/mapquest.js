// @generated wudysoft-api — /api/search/mapquest (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/mapquest",
  name: "mapquest",
  params: ["action"],
  required: ["action"],
  actions: ["locate", "search", "suggest", "reverse", "route", "place", "info"],
  primary: null,
  image: null,
  title: "Mapquest"
};

export default {
  name: "mapquest",
  aliases: [],
  description: "Mapquest (API search)",
  example: "mapquest",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
