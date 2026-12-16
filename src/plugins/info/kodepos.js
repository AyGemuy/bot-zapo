// @generated wudysoft-api — /api/info/kodepos
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "info/kodepos",
  name: "kodepos",
  params: ["kode", "index", "detail"],
  required: [],
  primary: null,
  image: null,
  title: "Kodepos",
  kind: "text",
  resp: [
    "message",
    "usage",
    "example",
    "kode",
    "count",
    "results",
    "nextUsage",
    "selectedIndex",
    "totalResults",
    "info",
    "detail"
  ]
};

export default {
  name: "kodepos",
  aliases: [],
  description: "Kodepos (API info)",
  example: "kodepos",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
