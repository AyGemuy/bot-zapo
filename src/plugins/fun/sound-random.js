// @generated wudysoft-api — /api/sound/random (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "sound/random",
  name: "sound-random",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Random"
};

export default {
  name: "sound-random",
  aliases: ["soundrandom"],
  description: "Random (API sound)",
  example: "sound-random",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
