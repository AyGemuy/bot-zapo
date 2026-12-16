// @generated wudysoft-api — /api/ai/boredhumans
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/boredhumans",
  name: "boredhumans",
  params: ["action"],
  required: ["action"],
  primary: null,
  image: null,
  title: "Boredhumans",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "boredhumans",
  aliases: [],
  description: "Boredhumans (API ai)",
  example: "boredhumans",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
