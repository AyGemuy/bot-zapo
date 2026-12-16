// @generated wudysoft-api — /api/ai/genora
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/genora",
  name: "genora",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Genora",
  kind: "data",
  resp: ["status", "result", "chunks"]
};

export default {
  name: "genora",
  aliases: [],
  description: "Genora (API ai)",
  example: "genora",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
