// @generated wudysoft-api — /api/tools/web/bypass/pndk
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/web/bypass/pndk","name":"web-bypass-pndk","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Web Bypass Pndk","kind":"data","resp":["result","status"]};

export default {
  name: "web-bypass-pndk",
  aliases: ["webbypasspndk"],
  description: "Web Bypass Pndk (API tools)",
  example: "web-bypass-pndk <url>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
