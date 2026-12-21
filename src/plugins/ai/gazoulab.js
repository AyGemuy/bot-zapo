// @generated wudysoft-api — /api/ai/gazou-lab (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/gazou-lab","name":"gazoulab","params":["action","imageUrl"],"required":["action"],"actions":["replace_bg","remove_bg","upscale"],"primary":null,"image":"imageUrl","title":"Gazou Lab"};

export default {
  name: "gazoulab",
  aliases: ["gazou-lab"],
  description: "Gazou Lab (API ai)",
  example: "gazoulab",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
