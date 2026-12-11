// @generated wudysoft-api — /api/ai/translapp
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/translapp",
  name: "translapp",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Translapp",
  kind: "data",
  resp: ["status", "uid", "result"]
};

export default {
  name: "translapp",
  aliases: [],
  description: "Translapp (API ai)",
  example: "translapp",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
