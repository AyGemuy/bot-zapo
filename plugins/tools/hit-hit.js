// @generated wudysoft-api — /api/tools/hit/hit
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/hit/hit",
  name: "hit-hit",
  params: ["sites"],
  required: [],
  primary: null,
  image: null,
  title: "Hit Hit",
  kind: "text",
  resp: ["success", "response", "message", "data"]
};

export default {
  name: "hit-hit",
  aliases: ["hithit"],
  description: "Hit Hit (API tools)",
  example: "hit-hit",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
