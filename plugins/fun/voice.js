// @generated wudysoft-api — /api/sound/voice (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "sound/voice",
  name: "voice",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Voice"
};

export default {
  name: "voice",
  aliases: [],
  description: "Voice (API sound)",
  example: "voice",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
