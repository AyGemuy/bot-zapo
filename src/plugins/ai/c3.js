// @generated wudysoft-api — /api/gpt/c3
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"gpt/c3","name":"c3","params":["your_qus","system","prompt"],"required":["your_qus"],"primary":"your_qus","image":null,"title":"C3","kind":"data","resp":["result"]};

export default {
  name: "c3",
  aliases: [],
  description: "C3 (API gpt)",
  example: "c3 <your_qus>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
