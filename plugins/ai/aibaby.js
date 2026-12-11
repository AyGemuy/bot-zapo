// @generated wudysoft-api — /api/ai/aibaby
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aibaby",
  name: "aibaby",
  params: ["ayah", "ibu", "gender"],
  required: [],
  primary: null,
  image: null,
  title: "Aibaby",
  kind: "image",
  resp: ["imageUrl"]
};

export default {
  name: "aibaby",
  aliases: [],
  description: "Aibaby (API ai)",
  example: "aibaby",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
