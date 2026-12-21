// @generated wudysoft-api — /api/ai/gen-prompt
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/gen-prompt","name":"genprompt","params":["title"],"required":["title"],"primary":"title","image":null,"title":"Gen Prompt","kind":"data","resp":["success","code","result"]};

export default {
  name: "genprompt",
  aliases: ["gen-prompt"],
  description: "Gen Prompt (API ai)",
  example: "genprompt <title>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
