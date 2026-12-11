// @generated wudysoft-api — /api/ai/scite
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/scite",
  name: "scite",
  params: ["_"],
  required: [],
  primary: null,
  image: null,
  title: "Scite",
  kind: "data",
  resp: ["success", "result"]
};

export default {
  name: "scite",
  aliases: [],
  description: "Scite (API ai)",
  example: "scite",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
