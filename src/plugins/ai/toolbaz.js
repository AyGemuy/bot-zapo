// @generated wudysoft-api — /api/ai/toolbaz
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/toolbaz",
  name: "toolbaz",
  params: ["action"],
  required: [],
  actions: ["chat", "model"],
  primary: null,
  image: null,
  title: "Toolbaz",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "toolbaz",
  aliases: [],
  description: "Toolbaz (API ai)",
  example: "toolbaz",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
