// @generated wudysoft-api — /api/tools/math
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/math","name":"tools-math","params":["expr","precision"],"required":[],"primary":null,"image":null,"title":"Math","kind":"data","resp":["result"]};

export default {
  name: "tools-math",
  aliases: ["toolsmath"],
  description: "Math (API tools)",
  example: "tools-math",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
