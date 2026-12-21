// @generated wudysoft-api — /api/ai/free-key/over-chat
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/free-key/over-chat","name":"free-key-over-chat","params":[],"required":[],"method":"get","primary":null,"image":null,"title":"Free Key Over Chat","kind":"data","resp":["result"]};

export default {
  name: "free-key-over-chat",
  aliases: ["freekeyoverchat"],
  description: "Free Key Over Chat (API ai)",
  example: "free-key-over-chat",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
