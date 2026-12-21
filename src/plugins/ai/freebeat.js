// @generated wudysoft-api — /api/ai/free-beat
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/free-beat","name":"freebeat","params":[],"required":[],"primary":null,"image":null,"title":"Free Beat","kind":"data","resp":["status","result","state"]};

export default {
  name: "freebeat",
  aliases: ["free-beat"],
  description: "Free Beat (API ai)",
  example: "freebeat",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
