// @generated wudysoft-api — /api/ai/heurist/imagine
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/heurist/imagine",
  name: "heurist-imagine",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Heurist Imagine",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "heurist-imagine",
  aliases: ["heuristimagine"],
  description: "Heurist Imagine (API ai)",
  example: "heurist-imagine",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
