// @generated wudysoft-api — /api/ai/eveninghoney (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/eveninghoney",
  name: "eveninghoney",
  params: ["action"],
  required: ["action"],
  actions: ["register", "characters", "detail", "chats", "send", "message", "list_key", "del_key"],
  primary: null,
  image: null,
  title: "Eveninghoney"
};

export default {
  name: "eveninghoney",
  aliases: [],
  description: "Eveninghoney (API ai)",
  example: "eveninghoney",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
