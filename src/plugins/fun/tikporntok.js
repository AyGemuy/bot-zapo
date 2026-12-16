// @generated wudysoft-api — /api/random/tikporntok
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "random/tikporntok",
  name: "tikporntok",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Tikporntok",
  kind: "data",
  resp: ["success", "data"]
};

export default {
  name: "tikporntok",
  aliases: [],
  description: "Tikporntok (API random)",
  example: "tikporntok",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
