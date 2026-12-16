// @generated wudysoft-api — /api/ai/aicharalab (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aicharalab",
  name: "aicharalab",
  params: ["action"],
  required: ["action"],
  actions: [
    "register",
    "txt2img",
    "img2img",
    "txt2vid",
    "img2vid",
    "character",
    "clothes",
    "status",
    "credits",
    "list_key",
    "del_key"
  ],
  primary: null,
  image: null,
  title: "Aicharalab"
};

export default {
  name: "aicharalab",
  aliases: [],
  description: "Aicharalab (API ai)",
  example: "aicharalab",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
