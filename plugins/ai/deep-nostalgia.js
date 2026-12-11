// @generated wudysoft-api — /api/ai/deep-nostalgia (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/deep-nostalgia",
  name: "deep-nostalgia",
  params: ["action"],
  required: ["action"],
  actions: [
    "register",
    "txt2video",
    "img2video",
    "img2img",
    "txt2img",
    "status",
    "list_key",
    "del_key"
  ],
  primary: null,
  image: null,
  title: "Deep Nostalgia"
};

export default {
  name: "deep-nostalgia",
  aliases: ["deepnostalgia"],
  description: "Deep Nostalgia (API ai)",
  example: "deep-nostalgia",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
