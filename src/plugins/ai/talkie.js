// @generated wudysoft-api — /api/ai/talkie
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/talkie","name":"talkie","params":["action","prompt","query"],"required":[],"actions":["chat","search"],"options":{"action":["chat","search"]},"primary":"prompt","image":null,"title":"Talkie","kind":"data","resp":["success","result"]};

export default {
  name: "talkie",
  aliases: [],
  description: "Talkie (API ai)",
  example: "talkie <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
