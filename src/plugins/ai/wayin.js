// @generated wudysoft-api — /api/ai/wayin
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/wayin","name":"wayin","params":["action","url","task_id"],"required":["action"],"actions":["create","status"],"options":{"action":["create","status"]},"primary":"url","image":null,"title":"Wayin","kind":"text","resp":["task_id","status","result","list","message"]};

export default {
  name: "wayin",
  aliases: [],
  description: "Wayin (API ai)",
  example: "wayin <url>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
