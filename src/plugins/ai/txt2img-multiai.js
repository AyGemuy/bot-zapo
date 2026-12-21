// @generated wudysoft-api — /api/ai/txt2img/multiai
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/txt2img/multiai","name":"txt2img-multiai","params":["action","prompt"],"required":["action"],"actions":["model","create"],"method":"get","primary":"prompt","image":null,"title":"Txt2img Multiai","kind":"data","resp":["result"]};

export default {
  name: "txt2img-multiai",
  aliases: ["txt2imgmultiai"],
  description: "Txt2img Multiai (API ai)",
  example: "txt2img-multiai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
