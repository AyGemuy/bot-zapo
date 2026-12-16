// @generated wudysoft-api — /api/ai/txt2prompt/random (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2prompt/random",
  name: "txt2prompt-random",
  versions: [1, 2],
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Txt2prompt Random"
};

export default {
  name: "txt2prompt-random",
  aliases: ["txt2promptrandom"],
  description: "Txt2prompt Random (API ai) · 2 versi",
  example: "txt2prompt-random --v 2",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
