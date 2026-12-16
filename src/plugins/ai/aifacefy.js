// @generated wudysoft-api — /api/ai/aifacefy (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aifacefy",
  name: "aifacefy",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Aifacefy",
  kind: "text",
  resp: ["success", "message", "availableTypes", "config"]
};

export default {
  name: "aifacefy",
  aliases: [],
  description: "Aifacefy (API ai)",
  example: "aifacefy",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
