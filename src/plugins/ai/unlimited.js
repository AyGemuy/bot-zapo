// @generated wudysoft-api — /api/ai/unlimited
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/unlimited",
  name: "unlimited",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Unlimited",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "unlimited",
  aliases: [],
  description: "Unlimited (API ai)",
  example: "unlimited",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
