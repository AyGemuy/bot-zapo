// @generated wudysoft-api — /api/gpt/contract
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "gpt/contract",
  name: "contract",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Contract",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "contract",
  aliases: [],
  description: "Contract (API gpt)",
  example: "contract <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
