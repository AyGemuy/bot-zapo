// @generated wudysoft-api — /api/tools/web/bypass
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/web/bypass","name":"web-bypass","versions":[1,2,3,4,5,6,7],"params":["url","type"],"required":[],"primary":"url","image":null,"title":"Web Bypass","kind":"text","resp":["status","code","message","result","password","success","domain","error","count"]};

export default {
  name: "web-bypass",
  aliases: ["webbypass"],
  description: "Web Bypass (API tools) · 7 versi",
  example: "web-bypass <url> --v 7",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
