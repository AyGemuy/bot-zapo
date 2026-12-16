// @generated wudysoft-api — /api/ai/dgaf (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/dgaf",
  name: "dgaf",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Dgaf",
  kind: "text",
  resp: ["status", "reply", "history", "error"]
};

export default {
  name: "dgaf",
  aliases: [],
  description: "Dgaf (API ai)",
  example: "dgaf <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
