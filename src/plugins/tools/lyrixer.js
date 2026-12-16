// @generated wudysoft-api — /api/tools/lyrixer (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/lyrixer",
  name: "lyrixer",
  params: ["audio"],
  required: ["audio"],
  primary: "audio",
  image: null,
  title: "Lyrixer"
};

export default {
  name: "lyrixer",
  aliases: [],
  description: "Lyrixer (API tools)",
  example: "lyrixer <audio>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
