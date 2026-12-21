// @generated wudysoft-api — /api/ai/seedream
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/seedream","name":"seedream","versions":[1,2,3],"v":{"1":{"params":["action","prompt","task_id"],"required":["action"],"actions":["generate","status"],"resp":["task_id"]},"2":{"params":["prompt"],"required":["prompt"]},"3":{"params":["prompt"],"required":["prompt"],"kind":"image","resp":["success","images","originalUrls","provider","model","taskId","credits","completedAt","details","rawOutput"]}},"params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Seedream","kind":"image","resp":["success","images","originalUrls","provider","model","taskId","credits","completedAt","details","rawOutput"]};

export default {
  name: "seedream",
  aliases: [],
  description: "Seedream (API ai) · 3 versi",
  example: "seedream <prompt> --v 3",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
