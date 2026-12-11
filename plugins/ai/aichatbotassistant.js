// @generated wudysoft-api — /api/ai/aichatbotassistant
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aichatbotassistant",
  name: "aichatbotassistant",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Aichatbotassistant",
  kind: "data",
  resp: ["status", "error", "result"]
};

export default {
  name: "aichatbotassistant",
  aliases: [],
  description: "Aichatbotassistant (API ai)",
  example: "aichatbotassistant",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
