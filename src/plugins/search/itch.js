// @generated wudysoft-api — /api/search/itch (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/itch",
  name: "itch",
  versions: [1, 2],
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Itch"
};

export default {
  name: "itch",
  aliases: [],
  description: "Itch (API search) · 2 versi",
  example: "itch --v 2",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
