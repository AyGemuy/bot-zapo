// @generated wudysoft-api — /api/ai/code-explain
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/code-explain",
  name: "code-explain",
  params: ["code"],
  required: ["code"],
  primary: "code",
  image: null,
  title: "Code Explain",
  kind: "data",
  resp: ["data", "error"]
};

export default {
  name: "code-explain",
  aliases: ["codeexplain"],
  description: "Code Explain (API ai)",
  example: "code-explain <code>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
