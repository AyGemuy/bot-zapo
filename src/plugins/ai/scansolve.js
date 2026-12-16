// @generated wudysoft-api — /api/ai/scansolve (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/scansolve",
  name: "scansolve",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Scansolve",
  resp: ["success", "error"]
};

export default {
  name: "scansolve",
  aliases: [],
  description: "Scansolve (API ai)",
  example: "scansolve",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
