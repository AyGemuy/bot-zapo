// @generated wudysoft-api — /api/ai/writingmate
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/writingmate",
  name: "writingmate",
  params: ["imageUrl", "prompt"],
  required: ["imageUrl"],
  primary: "prompt",
  image: "imageUrl",
  title: "Writingmate",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "writingmate",
  aliases: [],
  description: "Writingmate (API ai)",
  example: "writingmate <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
