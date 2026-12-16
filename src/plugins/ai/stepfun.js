// @generated wudysoft-api — /api/ai/stepfun
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/stepfun",
  name: "stepfun",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Stepfun",
  kind: "data",
  resp: ["status", "result", "chunks", "suggest", "state", "error"]
};

export default {
  name: "stepfun",
  aliases: [],
  description: "Stepfun (API ai)",
  example: "stepfun <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
