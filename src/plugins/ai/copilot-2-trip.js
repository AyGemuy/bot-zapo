// @generated wudysoft-api — /api/ai/copilot-2-trip
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/copilot-2-trip","name":"copilot-2-trip","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Copilot 2 Trip","kind":"data","resp":["result"]};

export default {
  name: "copilot-2-trip",
  aliases: ["copilot2trip"],
  description: "Copilot 2 Trip (API ai)",
  example: "copilot-2-trip <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
