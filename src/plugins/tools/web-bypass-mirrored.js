// @generated wudysoft-api — /api/tools/web/bypass/mirrored
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/web/bypass/mirrored","name":"web-bypass-mirrored","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Web Bypass Mirrored","kind":"data","resp":["status","error","total_files","is_multi","result"]};

export default {
  name: "web-bypass-mirrored",
  aliases: ["webbypassmirrored"],
  description: "Web Bypass Mirrored (API tools)",
  example: "web-bypass-mirrored <url>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
