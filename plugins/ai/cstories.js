// @generated wudysoft-api — /api/ai/cstories
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/cstories",
  name: "cstories",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Cstories",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "cstories",
  aliases: [],
  description: "Cstories (API ai)",
  example: "cstories",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
