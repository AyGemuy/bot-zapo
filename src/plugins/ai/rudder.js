// @generated wudysoft-api — /api/ai/rudder
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/rudder",
  name: "rudder",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Rudder",
  kind: "data",
  resp: ["status", "result"]
};

export default {
  name: "rudder",
  aliases: [],
  description: "Rudder (API ai)",
  example: "rudder <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
