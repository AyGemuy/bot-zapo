// @generated wudysoft-api — /api/ai/atomesus
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/atomesus",
  name: "atomesus",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Atomesus",
  kind: "data",
  resp: ["status", "result", "chunks", "state"]
};

export default {
  name: "atomesus",
  aliases: [],
  description: "Atomesus (API ai)",
  example: "atomesus <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
