// @generated wudysoft-api — /api/ai/airbrush (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/airbrush",
  name: "airbrush",
  params: ["image"],
  required: ["image"],
  primary: null,
  image: "image",
  title: "Airbrush",
  resp: ["styles", "mode"]
};

export default {
  name: "airbrush",
  aliases: [],
  description: "Airbrush (API ai)",
  example: "airbrush",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
