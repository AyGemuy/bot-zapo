// @generated wudysoft-api — /api/ai/exoml/gpt-1-image (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/exoml/gpt-1-image","name":"exoml-gpt1image","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Exoml Gpt 1 Image"};

export default {
  name: "exoml-gpt1image",
  aliases: ["exomlgpt1image","exoml-gpt-1-image"],
  description: "Exoml Gpt 1 Image (API ai)",
  example: "exoml-gpt1image <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
