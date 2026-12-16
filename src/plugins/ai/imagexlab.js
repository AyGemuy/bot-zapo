// @generated wudysoft-api — /api/ai/imagexlab (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/imagexlab",
  name: "imagexlab",
  params: ["action"],
  required: ["action"],
  actions: ["templates", "generate"],
  primary: null,
  image: null,
  title: "Imagexlab"
};

export default {
  name: "imagexlab",
  aliases: [],
  description: "Imagexlab (API ai)",
  example: "imagexlab",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
