// @generated wudysoft-api — /api/islami/umrotix (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "islami/umrotix",
  name: "umrotix",
  params: ["type", "surah", "ayat", "q"],
  required: [],
  primary: "q",
  image: null,
  title: "Umrotix"
};

export default {
  name: "umrotix",
  aliases: [],
  description: "Umrotix (API islami)",
  example: "umrotix <q>",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
