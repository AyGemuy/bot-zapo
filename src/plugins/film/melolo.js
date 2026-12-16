// @generated wudysoft-api — /api/film/melolo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "film/melolo",
  name: "melolo",
  params: ["action"],
  required: ["action"],
  actions: ["search", "detail", "model", "recommend"],
  primary: null,
  image: null,
  title: "Melolo"
};

export default {
  name: "melolo",
  aliases: [],
  description: "Melolo (API film)",
  example: "melolo",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
