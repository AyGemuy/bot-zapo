// @generated wudysoft-api — /api/film/dramabay (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "film/dramabay",
  name: "dramabay",
  params: ["action"],
  required: ["action"],
  actions: ["auth", "home", "search", "detail", "stream", "mark"],
  primary: null,
  image: null,
  title: "Dramabay"
};

export default {
  name: "dramabay",
  aliases: [],
  description: "Dramabay (API film)",
  example: "dramabay",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
