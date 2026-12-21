// @generated wudysoft-api — /api/tools/web/bypass/move2link
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/web/bypass/move2link","name":"web-bypass-move2link","params":["action","url","link","short_url","shortUrl","targetAction","targetUrl"],"required":["targetAction","targetUrl"],"primary":"targetAction","image":null,"title":"Web Bypass Move2link","kind":"data","resp":["action","status","result"]};

export default {
  name: "web-bypass-move2link",
  aliases: ["webbypassmove2link"],
  description: "Web Bypass Move2link (API tools)",
  example: "web-bypass-move2link <targetAction>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
