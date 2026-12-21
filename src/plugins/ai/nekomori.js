// @generated wudysoft-api — /api/ai/neko-mori (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/neko-mori","name":"nekomori","params":["action","query","useTags","message","assistantId","tagIndex","byIndex","link"],"required":[],"actions":["search","chat","tags","getId"],"primary":"query","image":null,"title":"Neko Mori","resp":["error","id"]};

export default {
  name: "nekomori",
  aliases: ["neko-mori"],
  description: "Neko Mori (API ai)",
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
