// @generated wudysoft-api — /api/ai/visworld (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/visworld",
  name: "visworld",
  params: ["action"],
  required: ["action"],
  actions: ["txt2img", "txt2vid"],
  primary: null,
  image: null,
  title: "Visworld"
};

export default {
  name: "visworld",
  aliases: [],
  description: "Visworld (API ai)",
  example: "visworld",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
