// @generated wudysoft-api — /api/ai/andisearch (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/andisearch",
  name: "andisearch",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Andisearch"
};

export default {
  name: "andisearch",
  aliases: [],
  description: "Andisearch (API ai)",
  example: "andisearch <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
