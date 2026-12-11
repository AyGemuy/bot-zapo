// @generated wudysoft-api — /api/tools/currency/calculate
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/currency/calculate",
  name: "currency-calculate",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Currency Calculate",
  kind: "text",
  resp: ["ok", "msg", "query", "result", "text", "rates", "map"]
};

export default {
  name: "currency-calculate",
  aliases: ["currencycalculate"],
  description: "Currency Calculate (API tools)",
  example: "currency-calculate",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
