// @generated wudysoft-api — /api/tools/landsat (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/landsat",
  name: "landsat",
  params: ["text"],
  required: ["text"],
  primary: "text",
  image: null,
  title: "Landsat",
  resp: ["input", "count", "letters", "html", "upload"]
};

export default {
  name: "landsat",
  aliases: [],
  description: "Landsat (API tools)",
  example: "landsat <text>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
