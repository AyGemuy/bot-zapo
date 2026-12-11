// @generated wudysoft-api — /api/anime/sasangeyou (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/sasangeyou",
  name: "sasangeyou",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Sasangeyou"
};

export default {
  name: "sasangeyou",
  aliases: [],
  description: "Sasangeyou (API anime)",
  example: "sasangeyou",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
