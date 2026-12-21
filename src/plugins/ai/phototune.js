// @generated wudysoft-api — /api/ai/photo-tune
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/photo-tune","name":"phototune","params":[],"required":[],"primary":null,"image":null,"title":"Photo Tune","kind":"data","resp":["status","result"]};

export default {
  name: "phototune",
  aliases: ["photo-tune"],
  description: "Photo Tune (API ai)",
  example: "phototune",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
