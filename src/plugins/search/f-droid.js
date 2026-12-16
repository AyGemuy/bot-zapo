// @generated wudysoft-api — /api/search/f-droid (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/f-droid",
  name: "f-droid",
  params: ["action"],
  required: ["action"],
  actions: ["search", "detail"],
  primary: null,
  image: null,
  title: "F Droid"
};

export default {
  name: "f-droid",
  aliases: ["fdroid"],
  description: "F Droid (API search)",
  example: "f-droid",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
