// @generated wudysoft-api — /api/ai/neko-mori (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/neko-mori","name":"neko-mori","params":["action","query","useTags","message","assistantId","tagIndex","byIndex","link"],"required":[],"actions":["search","chat","tags","getId"],"options":{"action":["search","chat","tags","getId"]},"primary":"query","image":null,"title":"Neko Mori","resp":["error","id"]};

export default {
  name: "neko-mori",
  aliases: ["nekomori"],
  description: "Neko Mori (API ai)",
  example: "neko-mori <query>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
