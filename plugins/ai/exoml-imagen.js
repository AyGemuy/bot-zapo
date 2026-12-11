// @generated wudysoft-api — /api/ai/exoml/imagen (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/exoml/imagen",
  name: "exoml-imagen",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Exoml Imagen"
};

export default {
  name: "exoml-imagen",
  aliases: ["exomlimagen"],
  description: "Exoml Imagen (API ai)",
  example: "exoml-imagen <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
