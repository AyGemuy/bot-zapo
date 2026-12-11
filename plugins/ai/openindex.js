// @generated wudysoft-api — /api/ai/openindex
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/openindex",
  name: "openindex",
  params: ["q"],
  required: ["q"],
  primary: "q",
  image: null,
  title: "Openindex",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "openindex",
  aliases: [],
  description: "Openindex (API ai)",
  example: "openindex <q>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
