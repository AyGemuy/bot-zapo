// @generated wudysoft-api — /api/tools/web/bypass/link-sumo
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/web/bypass/link-sumo","name":"web-bypass-link-sumo","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Web Bypass Link Sumo","kind":"text","resp":["status","result","message"]};

export default {
  name: "web-bypass-link-sumo",
  aliases: ["webbypasslinksumo"],
  description: "Web Bypass Link Sumo (API tools)",
  example: "web-bypass-link-sumo <url>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
