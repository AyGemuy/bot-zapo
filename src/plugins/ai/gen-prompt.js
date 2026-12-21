// @generated wudysoft-api — /api/ai/gen-prompt
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/gen-prompt","name":"gen-prompt","params":["title"],"required":["title"],"primary":"title","image":null,"title":"Gen Prompt","kind":"data","resp":["success","code","result"]};

export default {
  name: "gen-prompt",
  aliases: ["genprompt"],
  description: "Gen Prompt (API ai)",
  example: "gen-prompt <title>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
