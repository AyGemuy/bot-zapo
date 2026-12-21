// @generated wudysoft-api — /api/ai/learn-fast
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/learn-fast","name":"learn-fast","params":["prompt","uniqueId","sessionId","fileType","fileContent","filePath","fileName","fileSize","fileSizeDisplay","fileSuffix"],"required":[],"primary":"prompt","image":null,"title":"Learn Fast","kind":"data","resp":["result"]};

export default {
  name: "learn-fast",
  aliases: ["learnfast"],
  description: "Learn Fast (API ai)",
  example: "learn-fast <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
