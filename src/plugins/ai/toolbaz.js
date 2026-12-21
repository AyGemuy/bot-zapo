// @generated wudysoft-api — /api/ai/toolbaz
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/toolbaz","name":"toolbaz","params":["action","prompt"],"required":[],"actions":["chat","model"],"options":{"action":["chat","model"]},"primary":"prompt","image":null,"title":"Toolbaz","kind":"data","resp":["result"]};

export default {
  name: "toolbaz",
  aliases: [],
  description: "Toolbaz (API ai)",
  example: "toolbaz <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
