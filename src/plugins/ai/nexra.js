// @generated wudysoft-api — /api/ai/nexra
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/nexra","name":"nexra","params":["action","prompt","model","assistant","user","text","source","target","style","modelA","modelB"],"required":["action"],"actions":["stablediffusion15","stablediffusion21","stablediffusionXL","pixartA","pixartLcm","dalle","dalleMini","prodia","prodiaStablediffusion","prodiaStablediffusionXL","emi","chatGPT","chatComplements","translate"],"options":{"action":["stablediffusion15","stablediffusion21","stablediffusionXL","pixartA","pixartLcm","dalle","dalleMini","prodia","prodiaStablediffusion","prodiaStablediffusionXL","emi","chatGPT","chatComplements","translate"]},"primary":"prompt","image":null,"title":"Nexra","kind":"data","resp":["result"]};

export default {
  name: "nexra",
  aliases: [],
  description: "Nexra (API ai)",
  example: "nexra <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
