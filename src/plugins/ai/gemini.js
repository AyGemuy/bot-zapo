// @generated wudysoft-api — /api/ai/gemini
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/gemini","name":"gemini","versions":[1,2,3,4,5,6,7,8,9,10],"v":{"1":{"params":["prompt"],"required":["prompt"]},"2":{"params":["prompt"],"required":["prompt"]},"3":{"params":["prompt"],"required":["prompt"],"kind":"data","resp":["result"]},"4":{"params":["prompt"],"required":["prompt"]},"5":{"params":["action","prompt"],"required":["action"],"actions":["chat","image"],"kind":"data","resp":["success","result"]},"6":{"params":["prompt"],"required":["prompt"],"kind":"data","resp":["result","error","model","messages","provider"]},"7":{"params":["prompt"],"required":["prompt"],"kind":"data","resp":["result","chatId"]},"8":{"params":["action","prompt","messages"],"required":["action"],"actions":["chat","veo","imagen","image","models"]},"9":{"params":["prompt"],"required":["prompt"]},"10":{"params":["action","prompt","messages","conversation"],"required":["action"],"actions":["chat","image","audio"],"kind":"data","resp":["status","result"]}},"params":["action","prompt","messages","conversation"],"required":["action"],"actions":["chat","image","audio"],"primary":"prompt","image":null,"title":"Gemini","kind":"data","resp":["status","result"]};

export default {
  name: "gemini",
  aliases: [],
  description: "Gemini (API ai) · 10 versi",
  example: "gemini <prompt> --v 10",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
