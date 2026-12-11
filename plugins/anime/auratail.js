// @generated wudysoft-api — /api/anime/auratail (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/auratail",
  name: "auratail",
  params: ["action", "url", "query"],
  required: [],
  primary: "query",
  image: null,
  title: "Auratail"
};

export default {
  name: "auratail",
  aliases: [],
  description: "Auratail (API anime)",
  example: "auratail <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
