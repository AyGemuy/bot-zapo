// @generated wudysoft-api — /api/ai/manyai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/manyai",
  name: "manyai",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Manyai",
  kind: "data",
  resp: ["status", "result", "state"]
};

export default {
  name: "manyai",
  aliases: [],
  description: "Manyai (API ai)",
  example: "manyai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
