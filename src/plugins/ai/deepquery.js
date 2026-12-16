// @generated wudysoft-api — /api/ai/deepquery (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/deepquery",
  name: "deepquery",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Deepquery",
  resp: ["error", "msg"]
};

export default {
  name: "deepquery",
  aliases: [],
  description: "Deepquery (API ai)",
  example: "deepquery <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
