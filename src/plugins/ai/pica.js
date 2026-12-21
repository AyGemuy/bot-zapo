// @generated wudysoft-api — /api/ai/pica (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/pica","name":"pica","params":["action","prompt","dbId","style","aspectRatio","width","height","negativePrompt","image","ids"],"required":[],"actions":["chat","styles","image","status"],"options":{"action":["chat","styles","image","status"]},"primary":"prompt","image":"image","title":"Pica"};

export default {
  name: "pica",
  aliases: [],
  description: "Pica (API ai)",
  example: "pica <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
