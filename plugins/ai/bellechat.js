// @generated wudysoft-api — /api/ai/bellechat (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/bellechat",
  name: "bellechat",
  params: ["action"],
  required: ["action"],
  actions: ["search", "detail", "start", "end", "list", "chat"],
  primary: null,
  image: null,
  title: "Bellechat"
};

export default {
  name: "bellechat",
  aliases: [],
  description: "Bellechat (API ai)",
  example: "bellechat",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
