// @generated wudysoft-api — /api/ai/aiimageeditor (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aiimageeditor",
  name: "aiimageeditor",
  params: ["action"],
  required: ["action"],
  actions: ["generate", "styles", "status"],
  primary: null,
  image: null,
  title: "Aiimageeditor"
};

export default {
  name: "aiimageeditor",
  aliases: [],
  description: "Aiimageeditor (API ai)",
  example: "aiimageeditor",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
