// @generated wudysoft-api — /api/islami/quranmurottal (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "islami/quranmurottal",
  name: "quranmurottal",
  params: ["action"],
  required: ["action"],
  actions: ["qori", "list", "info", "ayat", "surah", "extract"],
  primary: null,
  image: null,
  title: "Quranmurottal",
  resp: ["action"]
};

export default {
  name: "quranmurottal",
  aliases: [],
  description: "Quranmurottal (API islami)",
  example: "quranmurottal",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
