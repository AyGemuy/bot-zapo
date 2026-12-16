// @generated wudysoft-api — /api/ai/freebeat
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/freebeat",
  name: "freebeat",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Freebeat",
  kind: "data",
  resp: ["status", "result", "state"]
};

export default {
  name: "freebeat",
  aliases: [],
  description: "Freebeat (API ai)",
  example: "freebeat",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
