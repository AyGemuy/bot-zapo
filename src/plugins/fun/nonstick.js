// @generated wudysoft-api — /api/sound/nonstick (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "sound/nonstick",
  name: "nonstick",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Nonstick"
};

export default {
  name: "nonstick",
  aliases: [],
  description: "Nonstick (API sound)",
  example: "nonstick",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
