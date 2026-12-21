// @generated wudysoft-api — /api/ai/belle-chat (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/belle-chat","name":"belle-chat","params":["action","query","role_id","prompt"],"required":["action"],"actions":["search","detail","start","end","list","chat"],"options":{"action":["search","detail","start","end","list","chat"]},"primary":"prompt","image":null,"title":"Belle Chat"};

export default {
  name: "belle-chat",
  aliases: ["bellechat"],
  description: "Belle Chat (API ai)",
  example: "belle-chat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
