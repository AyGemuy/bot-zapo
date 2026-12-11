// @generated wudysoft-api — /api/anime/rokuhentai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/rokuhentai",
  name: "rokuhentai",
  params: ["q", "index", "pdf"],
  required: ["q"],
  primary: "q",
  image: null,
  title: "Rokuhentai",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "rokuhentai",
  aliases: [],
  description: "Rokuhentai (API anime)",
  example: "rokuhentai <q>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
