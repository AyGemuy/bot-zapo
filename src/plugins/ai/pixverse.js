// @generated wudysoft-api — /api/ai/pixverse (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/pixverse","name":"pixverse","params":["action","prompt","imageUrl","token"],"required":["action"],"actions":["register","img2vid","list"],"options":{"action":["register","img2vid","list"]},"primary":"prompt","image":"imageUrl","title":"Pixverse"};

export default {
  name: "pixverse",
  aliases: [],
  description: "Pixverse (API ai)",
  example: "pixverse <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
