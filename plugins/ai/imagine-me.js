// @generated wudysoft-api — /api/ai/imagine-me
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/imagine-me",
  name: "imagine-me",
  params: ["image"],
  required: ["image"],
  primary: null,
  image: "image",
  title: "Imagine Me",
  kind: "data",
  resp: ["status", "result"]
};

export default {
  name: "imagine-me",
  aliases: ["imagineme"],
  description: "Imagine Me (API ai)",
  example: "imagine-me",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
