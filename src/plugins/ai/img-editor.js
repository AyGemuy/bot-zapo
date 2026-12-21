// @generated wudysoft-api — /api/ai/img-editor
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/img-editor","name":"img-editor","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Img Editor","kind":"data","resp":["result","taskId","status","progress","createdAt","completedAt"]};

export default {
  name: "img-editor",
  aliases: ["imgeditor"],
  description: "Img Editor (API ai)",
  example: "img-editor <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
