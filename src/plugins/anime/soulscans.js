// @generated wudysoft-api — /api/anime/soulscans (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/soulscans",
  name: "soulscans",
  params: ["action"],
  required: ["action"],
  actions: ["search", "detail", "download"],
  primary: null,
  image: null,
  title: "Soulscans"
};

export default {
  name: "soulscans",
  aliases: [],
  description: "Soulscans (API anime)",
  example: "soulscans",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
