// @generated wudysoft-api — /api/fun/alay
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "fun/alay",
  name: "alay",
  params: ["text"],
  required: ["text"],
  primary: "text",
  image: null,
  title: "Alay",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "alay",
  aliases: [],
  description: "Alay (API fun)",
  example: "alay <text>",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
