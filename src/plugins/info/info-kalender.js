// @generated wudysoft-api — /api/info/kalender (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "info/kalender",
  name: "info-kalender",
  versions: [1, 2],
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Kalender"
};

export default {
  name: "info-kalender",
  aliases: ["infokalender"],
  description: "Kalender (API info) · 2 versi",
  example: "info-kalender --v 2",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
