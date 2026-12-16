// @generated wudysoft-api — /api/ai/linangdata
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/linangdata",
  name: "linangdata",
  params: ["action"],
  required: [],
  actions: ["generate", "chatgpt", "restore", "remove", "revive"],
  primary: null,
  image: null,
  title: "Linangdata",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "linangdata",
  aliases: [],
  description: "Linangdata (API ai)",
  example: "linangdata",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
