// @generated wudysoft-api — /api/ai/spicy-chat
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/spicy-chat","name":"spicy-chat","params":["action","prompt","query"],"required":[],"actions":["chat","search"],"options":{"action":["chat","search"]},"primary":"prompt","image":null,"title":"Spicy Chat","kind":"data","resp":["success","result"]};

export default {
  name: "spicy-chat",
  aliases: ["spicychat"],
  description: "Spicy Chat (API ai)",
  example: "spicy-chat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
