// @generated wudysoft-api — /api/ai/chatgptfree (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chatgptfree",
  name: "chatgptfree",
  params: ["action"],
  required: ["action"],
  actions: ["chat", "models"],
  primary: null,
  image: null,
  title: "Chatgptfree"
};

export default {
  name: "chatgptfree",
  aliases: [],
  description: "Chatgptfree (API ai)",
  example: "chatgptfree",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
