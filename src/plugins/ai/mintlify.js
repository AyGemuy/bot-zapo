// @generated wudysoft-api — /api/ai/mintlify
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/mintlify",
  name: "mintlify",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Mintlify",
  kind: "data",
  resp: ["status", "mode", "result", "threadId", "error"]
};

export default {
  name: "mintlify",
  aliases: [],
  description: "Mintlify (API ai)",
  example: "mintlify <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
