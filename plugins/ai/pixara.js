// @generated wudysoft-api — /api/ai/pixara
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/pixara",
  name: "pixara",
  params: ["action"],
  required: ["action"],
  actions: ["models", "txt2img", "txt2vid", "img2vid", "status"],
  primary: null,
  image: null,
  title: "Pixara",
  kind: "text",
  resp: [
    "success",
    "type",
    "models",
    "error",
    "status",
    "progress",
    "result",
    "metadata",
    "task_id",
    "message",
    "rawData"
  ]
};

export default {
  name: "pixara",
  aliases: [],
  description: "Pixara (API ai)",
  example: "pixara",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
