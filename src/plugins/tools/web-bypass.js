// @generated wudysoft-api — /api/tools/web/bypass
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/web/bypass","name":"web-bypass","versions":[1,2,3,4,5,6,7],"v":{"1":{"params":[],"required":[],"kind":"text","resp":["status","code","message","result"]},"2":{"params":["url","type"],"required":["url"],"method":"get","resp":["password"]},"3":{"params":["url"],"required":["url"],"kind":"text","resp":["result","success","domain","message","error"]},"4":{"params":["url"],"required":["url"],"kind":"data","resp":["result","success","error"]},"5":{"params":["url"],"required":["url"],"kind":"data","resp":["success","error","result"]},"6":{"params":["url"],"required":["url"]},"7":{"params":["url"],"required":["url"],"kind":"data","resp":["status","result","count"]}},"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Web Bypass","kind":"data","resp":["status","result","count"]};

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
