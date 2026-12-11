// @generated wudysoft-api — /api/tools/hit/view
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/hit/view",
  name: "hit-view",
  params: ["sites"],
  required: [],
  primary: null,
  image: null,
  title: "Hit View",
  kind: "text",
  resp: ["success", "response", "data"]
};

export default {
  name: "hit-view",
  aliases: ["hitview"],
  description: "Hit View (API tools)",
  example: "hit-view",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
