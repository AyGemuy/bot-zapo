// @generated wudysoft-api — /api/film/zonafilm (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "film/zonafilm",
  name: "zonafilm",
  params: ["action"],
  required: ["action"],
  actions: ["detail", "search"],
  primary: null,
  image: null,
  title: "Zonafilm"
};

export default {
  name: "zonafilm",
  aliases: [],
  description: "Zonafilm (API film)",
  example: "zonafilm",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
