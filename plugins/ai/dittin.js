// @generated wudysoft-api — /api/ai/dittin (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/dittin",
  name: "dittin",
  params: ["action"],
  required: ["action"],
  actions: [
    "register",
    "login",
    "user_info",
    "image_gen",
    "status",
    "search",
    "start_chat",
    "chat_image",
    "send_message",
    "video_gen",
    "list_key",
    "del_key"
  ],
  primary: null,
  image: null,
  title: "Dittin"
};

export default {
  name: "dittin",
  aliases: [],
  description: "Dittin (API ai)",
  example: "dittin",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
