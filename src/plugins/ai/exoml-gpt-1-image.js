// @generated wudysoft-api — /api/ai/exoml/gpt-1-image (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/exoml/gpt-1-image","name":"exoml-gpt-1-image","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Exoml Gpt 1 Image"};

export default {
  name: "exoml-gpt-1-image",
  aliases: ["exomlgpt1image"],
  description: "Exoml Gpt 1 Image (API ai)",
  example: "exoml-gpt-1-image <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
