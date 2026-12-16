// @generated wudysoft-api — /api/ai/docsbot (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/docsbot",
  name: "docsbot",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Docsbot"
};

export default {
  name: "docsbot",
  aliases: [],
  description: "Docsbot (API ai)",
  example: "docsbot",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
