// @generated wudysoft-api — /api/ai/venice (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/venice","name":"venice","params":["action","prompt","messages"],"required":["action"],"actions":["chat","image","prompt_enhance"],"options":{"action":["chat","image","prompt_enhance"]},"primary":"prompt","image":null,"title":"Venice"};

export default {
  name: "venice",
  aliases: [],
  description: "Venice (API ai)",
  example: "venice <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
