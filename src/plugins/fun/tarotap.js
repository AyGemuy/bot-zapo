// @generated wudysoft-api — /api/fun/tarotap
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "fun/tarotap",
  name: "tarotap",
  params: ["action", "name", "locale", "email", "date", "selectedValue", "question"],
  required: [],
  primary: "question",
  image: null,
  title: "Tarotap",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "tarotap",
  aliases: [],
  description: "Tarotap (API fun)",
  example: "tarotap <question>",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
