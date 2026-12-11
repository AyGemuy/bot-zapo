// @generated wudysoft-api — /api/ai/exoml/runway (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/exoml/runway",
  name: "exoml-runway",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Exoml Runway"
};

export default {
  name: "exoml-runway",
  aliases: ["exomlrunway"],
  description: "Exoml Runway (API ai)",
  example: "exoml-runway <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
