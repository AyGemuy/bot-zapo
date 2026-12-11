// @generated wudysoft-api — /api/film/ngedrakor (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "film/ngedrakor",
  name: "ngedrakor",
  params: ["action"],
  required: ["action"],
  actions: ["auth", "settings", "home", "search", "detail"],
  primary: null,
  image: null,
  title: "Ngedrakor"
};

export default {
  name: "ngedrakor",
  aliases: [],
  description: "Ngedrakor (API film)",
  example: "ngedrakor",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
