// @generated wudysoft-api — /api/info/wabeta
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "info/wabeta",
  name: "wabeta",
  params: ["action", "url", "q"],
  required: ["action"],
  primary: "q",
  image: null,
  title: "Wabeta",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "wabeta",
  aliases: [],
  description: "Wabeta (API info)",
  example: "wabeta <q>",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
