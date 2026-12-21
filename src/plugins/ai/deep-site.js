// @generated wudysoft-api — /api/ai/deep-site
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/deep-site","name":"deep-site","versions":[1,2],"params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Deep Site","kind":"text","resp":["success","result","raw","error","message"]};

export default {
  name: "deep-site",
  aliases: ["deepsite"],
  description: "Deep Site (API ai) · 2 versi",
  example: "deep-site <prompt> --v 2",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
