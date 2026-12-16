// @generated wudysoft-api — /api/tools/vercel-cp
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/vercel-cp",
  name: "vercel-cp",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Vercel Cp",
  kind: "data",
  resp: ["status", "result"]
};

export default {
  name: "vercel-cp",
  aliases: ["vercelcp"],
  description: "Vercel Cp (API tools)",
  example: "vercel-cp <url>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
