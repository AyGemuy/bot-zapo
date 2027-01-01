// @generated wudysoft-api — /api/ai/story-chat
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/story-chat","name":"story-chat","params":["action"],"required":["action"],"primary":null,"image":null,"title":"Story Chat","kind":"data","resp":["status","action","result"]};

export default {
  name: "story-chat",
  aliases: [],
  description: "Story Chat (API ai)",
  example: "story-chat",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
