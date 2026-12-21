// @generated wudysoft-api — /api/tools/html-2-img
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/html-2-img","name":"tools-html2img","versions":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26],"v":{"1":{"params":["html"],"required":[],"kind":"data","resp":["url"]},"2":{"params":["html"],"required":[],"kind":"data","resp":["url"]},"3":{"params":["html"],"required":[],"kind":"data","resp":["url"]},"4":{"params":["html"],"required":[],"kind":"data","resp":["url"]},"5":{"params":["html"],"required":[],"method":"get","kind":"data","resp":["url"]},"6":{"params":["html"],"required":[],"method":"get","kind":"data","resp":["url"]},"7":{"params":["html"],"required":[],"kind":"data","resp":["url"]},"8":{"params":["html"],"required":[],"kind":"data","resp":["url"]},"9":{"params":["html"],"required":[],"kind":"data","resp":["url"]},"10":{"params":["html"],"required":[]},"11":{"params":["html"],"required":[],"kind":"data","resp":["url"]},"12":{"params":["html"],"required":[],"kind":"data","resp":["url"]},"13":{"params":["html"],"required":[],"kind":"data","resp":["url"]},"14":{"params":["html"],"required":[],"kind":"data","resp":["url"]},"15":{"params":["html"],"required":[],"kind":"data","resp":["url"]},"16":{"params":["html"],"required":[],"kind":"data","resp":["url"]},"17":{"params":["html"],"required":[],"kind":"data","resp":["url"]},"18":{"params":["html"],"required":[],"kind":"data","resp":["url"]},"19":{"params":["html"],"required":[],"kind":"data","resp":["url"]},"20":{"params":["html"],"required":[],"kind":"data","resp":["url"]},"21":{"params":["html"],"required":[],"kind":"data","resp":["url"]},"22":{"params":["html"],"required":[],"kind":"data","resp":["url","apiUrl","meta"]},"23":{"params":["html"],"required":[],"kind":"data","resp":["ok","data","error","url","fileName","outputFormat"]},"24":{"params":["html"],"required":[]},"25":{"params":["html"],"required":[]},"26":{"params":["html"],"required":[],"kind":"data","resp":["url"]}},"params":["html"],"required":[],"primary":"html","image":null,"title":"Html 2 Img","kind":"data","resp":["url"]};

export default {
  name: "tools-html2img",
  aliases: ["toolshtml2img","html-2-img"],
  description: "Html 2 Img (API tools) · 26 versi",
  example: "tools-html2img <html> --v 26",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
