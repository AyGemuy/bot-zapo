// @generated wudysoft-api — /api/ai/py-fiddle (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/py-fiddle",
  name: "py-fiddle",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Py Fiddle"
};

export default {
  name: "py-fiddle",
  aliases: ["pyfiddle"],
  description: "Py Fiddle (API ai)",
  example: "py-fiddle <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
