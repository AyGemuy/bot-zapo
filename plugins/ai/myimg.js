// @generated wudysoft-api — /api/ai/myimg
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/myimg",
  name: "myimg",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Myimg",
  kind: "text",
  resp: ["status", "code", "message", "mode", "result", "data"]
};

export default {
  name: "myimg",
  aliases: [],
  description: "Myimg (API ai)",
  example: "myimg",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
