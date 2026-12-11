// @generated wudysoft-api — /api/ai/aiphotogen (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aiphotogen",
  name: "aiphotogen",
  params: ["image"],
  required: ["image"],
  primary: null,
  image: "image",
  title: "Aiphotogen"
};

export default {
  name: "aiphotogen",
  aliases: [],
  description: "Aiphotogen (API ai)",
  example: "aiphotogen",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
