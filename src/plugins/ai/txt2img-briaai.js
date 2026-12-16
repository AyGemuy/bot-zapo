// @generated wudysoft-api — /api/ai/txt2img/briaai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/briaai",
  name: "txt2img-briaai",
  params: ["_"],
  required: [],
  primary: null,
  image: null,
  title: "Txt2img Briaai"
};

export default {
  name: "txt2img-briaai",
  aliases: ["txt2imgbriaai"],
  description: "Txt2img Briaai (API ai)",
  example: "txt2img-briaai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
