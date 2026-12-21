// @generated wudysoft-api — /api/ai/aidoc
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/aidoc","name":"aidoc","params":["action","prompt","modelId","clientUrl","isNew","transcript"],"required":[],"actions":["chat","image","audio"],"options":{"action":["chat","image","audio"]},"primary":"prompt","image":null,"title":"Aidoc","kind":"data","resp":["success","data"]};

export default {
  name: "aidoc",
  aliases: [],
  description: "Aidoc (API ai)",
  example: "aidoc <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
