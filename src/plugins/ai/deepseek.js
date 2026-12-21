// @generated wudysoft-api — /api/ai/deepseek
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/deepseek","name":"deepseek","versions":[1,2,3,4,5,6,7,8,9,10],"v":{"1":{"params":["prompt"],"required":["prompt"],"kind":"data","resp":["result"]},"2":{"params":["prompt"],"required":[],"kind":"data","resp":["success","code","result","chatId","sessionExpiry","messageCount","isNewSession","isFollowUp","think","model","temperature","max_tokens"]},"3":{"params":["prompt"],"required":["prompt"]},"4":{"params":["prompt"],"required":["prompt"],"kind":"data","resp":["result","id"]},"5":{"params":["prompt"],"required":["prompt"],"kind":"data","resp":["result"]},"6":{"params":["prompt"],"required":["prompt"]},"7":{"params":["prompt","messages"],"required":[],"kind":"data","resp":["result","model","finish_reason","usage","duration_ms","request_id","streamed"]},"8":{"params":["prompt"],"required":["prompt"]},"9":{"params":["prompt"],"required":["prompt"],"kind":"data","resp":["result","history","info"]},"10":{"params":["prompt"],"required":["prompt"],"kind":"data","resp":["status","result","chunks","state"]}},"params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Deepseek","kind":"data","resp":["status","result","chunks","state"]};

export default {
  name: "deepseek",
  aliases: [],
  description: "Deepseek (API ai) · 10 versi",
  example: "deepseek <prompt> --v 10",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
