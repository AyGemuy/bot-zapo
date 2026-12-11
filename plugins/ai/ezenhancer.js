// @generated wudysoft-api — /api/ai/ezenhancer
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/ezenhancer",
  name: "ezenhancer",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Ezenhancer",
  kind: "text",
  resp: [
    "status",
    "result",
    "error_type",
    "message",
    "available_modes",
    "mode",
    "attempts",
    "job_id"
  ]
};

export default {
  name: "ezenhancer",
  aliases: [],
  description: "Ezenhancer (API ai)",
  example: "ezenhancer",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
