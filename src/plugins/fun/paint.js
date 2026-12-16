// @generated wudysoft-api — /api/fun/paint
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "fun/paint",
  name: "paint",
  params: ["imageUrl", "prompt"],
  required: ["imageUrl", "prompt"],
  primary: "prompt",
  image: "imageUrl",
  title: "Paint",
  kind: "data",
  resp: ["status", "data"]
};

export default {
  name: "paint",
  aliases: [],
  description: "Paint (API fun)",
  example: "paint <prompt>",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
