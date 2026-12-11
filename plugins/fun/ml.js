// @generated wudysoft-api — /api/sound/ml (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "sound/ml",
  name: "ml",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Ml",
  resp: ["success", "sound"]
};

export default {
  name: "ml",
  aliases: [],
  description: "Ml (API sound)",
  example: "ml",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
