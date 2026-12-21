// @generated wudysoft-api — /api/ai/txt2img/multiai
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/txt2img/multiai","name":"txt2img-multiai","params":["action"],"required":["action"],"actions":["model","create"],"options":{"action":["model","create"]},"method":"get","primary":null,"image":null,"title":"Txt2img Multiai","kind":"data","resp":["result"]};

export default {
  name: "txt2img-multiai",
  aliases: ["txt2imgmultiai"],
  description: "Txt2img Multiai (API ai)",
  example: "txt2img-multiai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
