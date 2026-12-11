// @generated wudysoft-api — /api/ai/flowgpt (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/flowgpt",
  name: "flowgpt",
  params: ["action"],
  required: ["action"],
  actions: ["search", "chat"],
  primary: null,
  image: null,
  title: "Flowgpt"
};

export default {
  name: "flowgpt",
  aliases: [],
  description: "Flowgpt (API ai)",
  example: "flowgpt",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
