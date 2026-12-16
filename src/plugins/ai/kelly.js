// @generated wudysoft-api — /api/ai/kelly
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/kelly",
  name: "kelly",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Kelly",
  kind: "text",
  resp: ["status", "message", "data", "details"]
};

export default {
  name: "kelly",
  aliases: [],
  description: "Kelly (API ai)",
  example: "kelly",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
