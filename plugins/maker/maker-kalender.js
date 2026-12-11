// @generated wudysoft-api — /api/maker/kalender (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/kalender",
  name: "maker-kalender",
  versions: [1],
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Kalender"
};

export default {
  name: "maker-kalender",
  aliases: ["makerkalender"],
  description: "Kalender (API maker) · 1 versi",
  example: "maker-kalender --v 1",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
