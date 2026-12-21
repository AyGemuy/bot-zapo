// @generated wudysoft-api — /api/ai/gali-chat
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/gali-chat","name":"gali-chat","params":["message","prompt","threadId"],"required":[],"primary":"prompt","image":null,"title":"Gali Chat","kind":"data","resp":["result"]};

export default {
  name: "gali-chat",
  aliases: ["galichat"],
  description: "Gali Chat (API ai)",
  example: "gali-chat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
