// @generated wudysoft-api — /api/ai/typegpt
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/typegpt",
  name: "typegpt",
  params: ["role", "prompt", "model", "type"],
  required: ["role", "prompt", "model", "type"],
  primary: "role",
  image: null,
  title: "Typegpt",
  kind: "text",
  resp: ["result", "response"]
};

export default {
  name: "typegpt",
  aliases: [],
  description: "Typegpt (API ai)",
  example: "typegpt <role>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
