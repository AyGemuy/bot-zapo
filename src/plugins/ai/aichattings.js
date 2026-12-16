// @generated wudysoft-api — /api/ai/aichattings (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aichattings",
  name: "aichattings",
  params: ["action"],
  required: ["action"],
  actions: ["search", "chat"],
  primary: null,
  image: null,
  title: "Aichattings"
};

export default {
  name: "aichattings",
  aliases: [],
  description: "Aichattings (API ai)",
  example: "aichattings",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
