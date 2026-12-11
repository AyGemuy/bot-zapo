// @generated wudysoft-api — /api/search/music-finder (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/music-finder",
  name: "music-finder",
  params: ["service", "query", "url", "quality", "extension", "title"],
  required: ["service"],
  primary: "service",
  image: null,
  title: "Music Finder"
};

export default {
  name: "music-finder",
  aliases: ["musicfinder"],
  description: "Music Finder (API search)",
  example: "music-finder <service>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
