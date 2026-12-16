// @generated wudysoft-api — /api/film/jowo-tv (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "film/jowo-tv",
  name: "jowo-tv",
  params: ["action"],
  required: ["action"],
  actions: [
    "init",
    "config",
    "user",
    "reward",
    "list",
    "detail",
    "search",
    "recommend",
    "history",
    "del_history",
    "rack",
    "save_rack",
    "del_rack"
  ],
  primary: null,
  image: null,
  title: "Jowo Tv"
};

export default {
  name: "jowo-tv",
  aliases: ["jowotv"],
  description: "Jowo Tv (API film)",
  example: "jowo-tv",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
