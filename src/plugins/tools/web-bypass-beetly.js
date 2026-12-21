// @generated wudysoft-api — /api/tools/web/bypass/beetly
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/web/bypass/beetly","name":"web-bypass-beetly","params":["action","url","link","short_url","shortUrl","targetAction","targetUrl"],"required":["targetAction","targetUrl"],"primary":"targetAction","image":null,"title":"Web Bypass Beetly","kind":"data","resp":["action","status","result"]};

export default {
  name: "web-bypass-beetly",
  aliases: ["webbypassbeetly"],
  description: "Web Bypass Beetly (API tools)",
  example: "web-bypass-beetly <targetAction>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
