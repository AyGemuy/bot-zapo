// @generated wudysoft-api — /api/anime/character-finder (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/character-finder",
  name: "character-finder",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Character Finder"
};

export default {
  name: "character-finder",
  aliases: ["characterfinder"],
  description: "Character Finder (API anime)",
  example: "character-finder <url>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
