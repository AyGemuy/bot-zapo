// @generated wudysoft-api — /api/ai/img-editor
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/img-editor","name":"imgeditor","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Img Editor","kind":"data","resp":["result","taskId","status","progress","createdAt","completedAt"]};

export default {
  name: "imgeditor",
  aliases: ["img-editor"],
  description: "Img Editor (API ai)",
  example: "imgeditor <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
