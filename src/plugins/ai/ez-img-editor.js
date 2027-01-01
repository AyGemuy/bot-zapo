// @generated wudysoft-api — /api/ai/ez-img-editor
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ez-img-editor","name":"ez-img-editor","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Ez Img Editor","kind":"data","resp":["success","error","url"]};

export default {
  name: "ez-img-editor",
  aliases: [],
  description: "Ez Img Editor (API ai)",
  example: "ez-img-editor <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
