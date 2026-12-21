// @generated wudysoft-api — /api/ai/brainrot
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/brainrot","name":"ai-brainrot","versions":[1],"v":{"1":{"params":["idea"],"required":["idea"],"kind":"data","resp":["success","meta","data","raw_model"]}},"params":["idea"],"required":["idea"],"primary":"idea","image":null,"title":"Brainrot","kind":"data","resp":["success","meta","data","raw_model"]};

export default {
  name: "ai-brainrot",
  aliases: ["aibrainrot"],
  description: "Brainrot (API ai) · 1 versi",
  example: "ai-brainrot <idea> --v 1",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
