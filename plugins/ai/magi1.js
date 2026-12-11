// @generated wudysoft-api — /api/ai/magi1 (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/magi1",
  name: "magi1",
  params: ["action"],
  required: ["action"],
  actions: ["chat", "generate", "search"],
  primary: null,
  image: null,
  title: "Magi1",
  resp: ["action"]
};

export default {
  name: "magi1",
  aliases: [],
  description: "Magi1 (API ai)",
  example: "magi1",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
