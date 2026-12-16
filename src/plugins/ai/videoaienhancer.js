// @generated wudysoft-api — /api/ai/videoaienhancer
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/videoaienhancer",
  name: "videoaienhancer",
  params: ["media"],
  required: ["media"],
  primary: "media",
  image: null,
  title: "Videoaienhancer",
  kind: "data",
  resp: ["status", "result", "time", "length", "mode"]
};

export default {
  name: "videoaienhancer",
  aliases: [],
  description: "Videoaienhancer (API ai)",
  example: "videoaienhancer <media>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
