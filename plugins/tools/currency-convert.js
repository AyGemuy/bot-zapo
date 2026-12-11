// @generated wudysoft-api — /api/tools/currency/convert
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/currency/convert",
  name: "currency-convert",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Currency Convert",
  kind: "data",
  resp: [
    "success",
    "timestamp",
    "query",
    "result",
    "input",
    "rate",
    "market",
    "charts",
    "comparison",
    "metadata",
    "error"
  ]
};

export default {
  name: "currency-convert",
  aliases: ["currencyconvert"],
  description: "Currency Convert (API tools)",
  example: "currency-convert",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
