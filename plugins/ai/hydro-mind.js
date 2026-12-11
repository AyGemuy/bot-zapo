// @generated wudysoft-api — /api/ai/hydro-mind (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/hydro-mind",
  name: "hydro-mind",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Hydro Mind",
  resp: ["error"]
};

export default {
  name: "hydro-mind",
  aliases: ["hydromind"],
  description: "Hydro Mind (API ai)",
  example: "hydro-mind <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
