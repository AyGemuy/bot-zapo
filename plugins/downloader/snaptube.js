// @generated wudysoft-api — /api/download/snaptube (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/snaptube",
  name: "snaptube",
  params: ["action"],
  required: ["action"],
  actions: ["search", "batch", "lyrics", "subtitles", "download", "formats"],
  primary: null,
  image: null,
  title: "Snaptube",
  resp: ["status", "action"]
};

export default {
  name: "snaptube",
  aliases: [],
  description: "Snaptube (API download)",
  example: "snaptube",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
