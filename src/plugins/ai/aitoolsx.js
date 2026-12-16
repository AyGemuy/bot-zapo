// @generated wudysoft-api — /api/ai/aitoolsx (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aitoolsx",
  name: "aitoolsx",
  params: ["action"],
  required: ["action"],
  actions: ["register", "login", "txt2img", "img2img", "list_key", "del_key", "status"],
  primary: null,
  image: null,
  title: "Aitoolsx"
};

export default {
  name: "aitoolsx",
  aliases: [],
  description: "Aitoolsx (API ai)",
  example: "aitoolsx",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
