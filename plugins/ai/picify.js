// @generated wudysoft-api — /api/ai/picify
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/picify",
  name: "picify",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Picify",
  kind: "data",
  resp: [
    "categories",
    "items",
    "thumb_url",
    "model_url",
    "result",
    "task_id",
    "status",
    "mess_error"
  ]
};

export default {
  name: "picify",
  aliases: [],
  description: "Picify (API ai)",
  example: "picify",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
