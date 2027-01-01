// @generated wudysoft-api — /api/ai/v2fun (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/v2fun","name":"v2fun","params":["action","q","token"],"required":["action"],"actions":["models","gallery","detail","generate","edit","multiview","animation","enhance","progress","quota"],"options":{"action":["models","gallery","detail","generate","edit","multiview","animation","enhance","progress","quota"]},"primary":"q","image":null,"title":"V2fun","resp":["action"]};

export default {
  name: "v2fun",
  aliases: [],
  description: "V2fun (API ai)",
  example: "v2fun <q>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
