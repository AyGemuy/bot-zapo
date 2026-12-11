// @generated wudysoft-api — /api/ai/exoml/suno (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/exoml/suno",
  name: "exoml-suno",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Exoml Suno",
  resp: ["status", "error"]
};

export default {
  name: "exoml-suno",
  aliases: ["exomlsuno"],
  description: "Exoml Suno (API ai)",
  example: "exoml-suno <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
