// @generated wudysoft-api — /api/sound/qobuz (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "sound/qobuz",
  name: "qobuz",
  params: ["action"],
  required: ["action"],
  primary: null,
  image: null,
  title: "Qobuz"
};

export default {
  name: "qobuz",
  aliases: [],
  description: "Qobuz (API sound)",
  example: "qobuz",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
