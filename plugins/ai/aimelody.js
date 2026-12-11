// @generated wudysoft-api — /api/ai/aimelody
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aimelody",
  name: "aimelody",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Aimelody",
  kind: "data",
  resp: ["success", "error", "data", "detail"]
};

export default {
  name: "aimelody",
  aliases: [],
  description: "Aimelody (API ai)",
  example: "aimelody",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
