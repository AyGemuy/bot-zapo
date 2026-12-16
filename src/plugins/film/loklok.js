// @generated wudysoft-api — /api/film/loklok (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "film/loklok",
  name: "loklok",
  params: ["action"],
  required: ["action"],
  actions: ["search", "detail"],
  primary: null,
  image: null,
  title: "Loklok",
  resp: ["action"]
};

export default {
  name: "loklok",
  aliases: [],
  description: "Loklok (API film)",
  example: "loklok",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
