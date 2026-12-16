// @generated wudysoft-api — /api/search/fontmeme (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/fontmeme",
  name: "fontmeme",
  params: ["action"],
  required: ["action"],
  actions: ["search", "assets", "generate", "font_use"],
  primary: null,
  image: null,
  title: "Fontmeme",
  resp: ["action"]
};

export default {
  name: "fontmeme",
  aliases: [],
  description: "Fontmeme (API search)",
  example: "fontmeme",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
