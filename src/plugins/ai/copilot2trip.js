// @generated wudysoft-api — /api/ai/copilot-2-trip
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/copilot-2-trip","name":"copilot2trip","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Copilot 2 Trip","kind":"data","resp":["result"]};

export default {
  name: "copilot2trip",
  aliases: ["copilot-2-trip"],
  description: "Copilot 2 Trip (API ai)",
  example: "copilot2trip <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
