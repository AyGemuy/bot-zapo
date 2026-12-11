// @generated wudysoft-api — /api/search/infotourney (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/infotourney",
  name: "infotourney",
  params: ["action"],
  required: ["action"],
  actions: ["search", "list", "detail", "menu"],
  primary: null,
  image: null,
  title: "Infotourney",
  resp: ["success", "action"]
};

export default {
  name: "infotourney",
  aliases: [],
  description: "Infotourney (API search)",
  example: "infotourney",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
