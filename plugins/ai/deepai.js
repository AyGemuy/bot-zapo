// @generated wudysoft-api — /api/ai/deepai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/deepai",
  name: "deepai",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Deepai",
  kind: "text",
  resp: ["status", "code", "message"]
};

export default {
  name: "deepai",
  aliases: [],
  description: "Deepai (API ai)",
  example: "deepai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
