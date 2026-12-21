// @generated wudysoft-api — /api/ai/imagex-lab (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/imagex-lab","name":"imagexlab","params":["action","image"],"required":["action"],"actions":["templates","generate"],"primary":null,"image":"image","title":"Imagex Lab"};

export default {
  name: "imagexlab",
  aliases: ["imagex-lab"],
  description: "Imagex Lab (API ai)",
  example: "imagexlab",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
