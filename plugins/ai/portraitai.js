// @generated wudysoft-api — /api/ai/portraitai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/portraitai",
  name: "portraitai",
  params: ["image"],
  required: ["image"],
  primary: null,
  image: "image",
  title: "Portraitai",
  kind: "data",
  resp: ["result", "total"]
};

export default {
  name: "portraitai",
  aliases: [],
  description: "Portraitai (API ai)",
  example: "portraitai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
