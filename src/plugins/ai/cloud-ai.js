// @generated wudysoft-api — /api/ai/cloud-ai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/cloud-ai",
  name: "cloud-ai",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Cloud Ai",
  kind: "data",
  resp: ["result", "error"]
};

export default {
  name: "cloud-ai",
  aliases: ["cloudai"],
  description: "Cloud Ai (API ai)",
  example: "cloud-ai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
