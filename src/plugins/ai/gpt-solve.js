// @generated wudysoft-api — /api/ai/gpt-solve (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/gpt-solve",
  name: "gpt-solve",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Gpt Solve",
  resp: ["roomId", "state"]
};

export default {
  name: "gpt-solve",
  aliases: ["gptsolve"],
  description: "Gpt Solve (API ai)",
  example: "gpt-solve <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
