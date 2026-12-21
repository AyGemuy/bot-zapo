// @generated wudysoft-api — /api/ai/olmo
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/olmo","name":"olmo","params":["action","content","model","host","options"],"required":["action"],"actions":["chat","whoami","models"],"primary":"content","image":null,"title":"Olmo","kind":"data","resp":["result"]};

export default {
  name: "olmo",
  aliases: [],
  description: "Olmo (API ai)",
  example: "olmo <content>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
