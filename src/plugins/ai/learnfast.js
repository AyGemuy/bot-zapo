// @generated wudysoft-api — /api/ai/learnfast
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/learnfast",
  name: "learnfast",
  params: [
    "prompt",
    "uniqueId",
    "sessionId",
    "fileType",
    "fileContent",
    "filePath",
    "fileName",
    "fileSize",
    "fileSizeDisplay",
    "fileSuffix"
  ],
  required: [],
  primary: "prompt",
  image: null,
  title: "Learnfast",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "learnfast",
  aliases: [],
  description: "Learnfast (API ai)",
  example: "learnfast <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
