// @generated wudysoft-api — /api/ai/mymap
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/mymap",
  name: "mymap",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Mymap",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "mymap",
  aliases: [],
  description: "Mymap (API ai)",
  example: "mymap <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
