// @generated wudysoft-api — /api/ai/zahanat
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/zahanat",
  name: "zahanat",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Zahanat",
  kind: "data",
  resp: ["result", "email", "password", "error"]
};

export default {
  name: "zahanat",
  aliases: [],
  description: "Zahanat (API ai)",
  example: "zahanat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
