// @generated wudysoft-api — /api/fun/jagokata
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "fun/jagokata",
  name: "jagokata",
  params: ["query"],
  required: ["query"],
  primary: "query",
  image: null,
  title: "Jagokata",
  kind: "image",
  resp: ["images", "quotes"]
};

export default {
  name: "jagokata",
  aliases: [],
  description: "Jagokata (API fun)",
  example: "jagokata <query>",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
