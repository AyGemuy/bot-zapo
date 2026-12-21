// @generated wudysoft-api — /api/ai/google-bridge
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/google-bridge","name":"google-bridge","params":["input","book_id","conversation_id","prompt"],"required":["input"],"primary":"input","image":null,"title":"Google Bridge","kind":"data","resp":["result"]};

export default {
  name: "google-bridge",
  aliases: ["googlebridge"],
  description: "Google Bridge (API ai)",
  example: "google-bridge <input>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
