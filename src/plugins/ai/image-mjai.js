// @generated wudysoft-api — /api/ai/image/mjai
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/image/mjai","name":"image-mjai","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Image Mjai","kind":"data","resp":["result","id","prompt","executedPrompt","generateTime","completeTime","type","batchSize","nsfwFlag","state"]};

export default {
  name: "image-mjai",
  aliases: ["imagemjai"],
  description: "Image Mjai (API ai)",
  example: "image-mjai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
