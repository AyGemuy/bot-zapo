// @generated wudysoft-api — /api/anime/gogoanime (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/gogoanime",
  name: "gogoanime",
  params: ["action", "name", "page", "episode"],
  required: [],
  primary: "name",
  image: null,
  title: "Gogoanime"
};

export default {
  name: "gogoanime",
  aliases: [],
  description: "Gogoanime (API anime)",
  example: "gogoanime <name>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
