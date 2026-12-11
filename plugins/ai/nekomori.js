// @generated wudysoft-api — /api/ai/nekomori (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/nekomori",
  name: "nekomori",
  params: ["action", "query", "useTags", "message", "assistantId", "tagIndex", "byIndex", "link"],
  required: [],
  actions: ["search", "chat", "tags", "getId"],
  primary: "query",
  image: null,
  title: "Nekomori",
  resp: ["error", "id"]
};

export default {
  name: "nekomori",
  aliases: [],
  description: "Nekomori (API ai)",
  example: "nekomori <query>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
