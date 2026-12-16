// @generated wudysoft-api — /api/ai/artifex (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/artifex",
  name: "artifex",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Artifex",
  kind: "text",
  resp: ["status", "message"]
};

export default {
  name: "artifex",
  aliases: [],
  description: "Artifex (API ai)",
  example: "artifex",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
