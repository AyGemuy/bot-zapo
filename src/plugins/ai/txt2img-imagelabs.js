// @generated wudysoft-api — /api/ai/txt2img/image-labs
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/txt2img/image-labs","name":"txt2img-imagelabs","params":["action","prompt"],"required":["action"],"actions":["reprompt","txt2img"],"primary":"prompt","image":null,"title":"Txt2img Image Labs","kind":"data","resp":["success","result"]};

export default {
  name: "txt2img-imagelabs",
  aliases: ["txt2imgimagelabs","txt2img-image-labs"],
  description: "Txt2img Image Labs (API ai)",
  example: "txt2img-imagelabs <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
