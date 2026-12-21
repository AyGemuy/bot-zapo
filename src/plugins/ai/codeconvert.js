// @generated wudysoft-api — /api/ai/code-convert (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/code-convert","name":"codeconvert","params":[],"required":[],"primary":null,"image":null,"title":"Code Convert"};

export default {
  name: "codeconvert",
  aliases: ["code-convert"],
  description: "Code Convert (API ai)",
  example: "codeconvert",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
