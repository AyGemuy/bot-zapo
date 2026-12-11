// @generated wudysoft-api — /api/ai/visionwizard
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/visionwizard",
  name: "visionwizard",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Visionwizard",
  kind: "data",
  resp: ["result", "history", "info", "error"]
};

export default {
  name: "visionwizard",
  aliases: [],
  description: "Visionwizard (API ai)",
  example: "visionwizard <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
