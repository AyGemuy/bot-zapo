// @generated wudysoft-api — /api/ai/imagex-lab (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/imagex-lab","name":"imagex-lab","params":["action","image"],"required":["action"],"actions":["templates","generate"],"options":{"action":["templates","generate"]},"primary":null,"image":"image","title":"Imagex Lab"};

export default {
  name: "imagex-lab",
  aliases: ["imagexlab"],
  description: "Imagex Lab (API ai)",
  example: "imagex-lab",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
