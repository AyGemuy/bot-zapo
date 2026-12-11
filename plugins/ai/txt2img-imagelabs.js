// @generated wudysoft-api — /api/ai/txt2img/imagelabs
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/imagelabs",
  name: "txt2img-imagelabs",
  params: ["action"],
  required: ["action"],
  actions: ["reprompt", "txt2img"],
  primary: null,
  image: null,
  title: "Txt2img Imagelabs",
  kind: "data",
  resp: ["success", "result"]
};

export default {
  name: "txt2img-imagelabs",
  aliases: ["txt2imgimagelabs"],
  description: "Txt2img Imagelabs (API ai)",
  example: "txt2img-imagelabs",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
