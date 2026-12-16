// @generated wudysoft-api — /api/ai/label4
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/label4",
  name: "label4",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Label4",
  kind: "data",
  resp: ["result", "sid", "error"]
};

export default {
  name: "label4",
  aliases: [],
  description: "Label4 (API ai)",
  example: "label4 <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
