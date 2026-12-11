// @generated wudysoft-api — /api/ai/dall-efree
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/dall-efree",
  name: "dall-efree",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Dall Efree",
  kind: "data",
  resp: ["result", "token", "status", "msg"]
};

export default {
  name: "dall-efree",
  aliases: ["dallefree"],
  description: "Dall Efree (API ai)",
  example: "dall-efree <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
