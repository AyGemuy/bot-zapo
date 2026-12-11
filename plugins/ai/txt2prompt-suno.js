// @generated wudysoft-api — /api/ai/txt2prompt/suno
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2prompt/suno",
  name: "txt2prompt-suno",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Txt2prompt Suno",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "txt2prompt-suno",
  aliases: ["txt2promptsuno"],
  description: "Txt2prompt Suno (API ai)",
  example: "txt2prompt-suno <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
