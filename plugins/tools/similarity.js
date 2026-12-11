// @generated wudysoft-api — /api/tools/similarity
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/similarity",
  name: "similarity",
  params: ["text1", "text2"],
  required: ["text1", "text2"],
  primary: "text1",
  image: null,
  title: "Similarity",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "similarity",
  aliases: [],
  description: "Similarity (API tools)",
  example: "similarity <text1>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
