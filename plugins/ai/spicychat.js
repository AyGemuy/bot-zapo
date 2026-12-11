// @generated wudysoft-api — /api/ai/spicychat
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/spicychat",
  name: "spicychat",
  params: ["action"],
  required: [],
  actions: ["chat", "search"],
  primary: null,
  image: null,
  title: "Spicychat",
  kind: "data",
  resp: ["success", "result"]
};

export default {
  name: "spicychat",
  aliases: [],
  description: "Spicychat (API ai)",
  example: "spicychat",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
