// @generated wudysoft-api — /api/ai/deep-bolt
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/deep-bolt","name":"deepbolt","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Deep Bolt","kind":"data","resp":["id","result"]};

export default {
  name: "deepbolt",
  aliases: ["deep-bolt"],
  description: "Deep Bolt (API ai)",
  example: "deepbolt <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
