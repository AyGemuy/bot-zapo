// @generated wudysoft-api — /api/search/song (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/song",
  name: "song",
  versions: [1, 2],
  params: ["action"],
  required: ["action"],
  actions: ["search", "download", "lyrics"],
  primary: null,
  image: null,
  title: "Song",
  resp: ["status", "action"]
};

export default {
  name: "song",
  aliases: [],
  description: "Song (API search) · 2 versi",
  example: "song --v 2",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
