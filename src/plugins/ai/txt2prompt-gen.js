// @generated wudysoft-api — /api/ai/txt2prompt/gen (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2prompt/gen",
  name: "txt2prompt-gen",
  params: ["message", "assistantMessage"],
  required: [],
  primary: "message",
  image: null,
  title: "Txt2prompt Gen"
};

export default {
  name: "txt2prompt-gen",
  aliases: ["txt2promptgen"],
  description: "Txt2prompt Gen (API ai)",
  example: "txt2prompt-gen <message>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
