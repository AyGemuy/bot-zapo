// @generated wudysoft-api — /api/tools/html-2-vid
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/html-2-vid","name":"html-2-vid","versions":[1,2,3],"v":{"1":{"params":["html"],"required":[]},"2":{"params":["html","json"],"required":[],"kind":"data","resp":["success","data"]},"3":{"params":["url","html","json"],"required":[],"kind":"video","resp":["success","videoUrl","meta"]}},"params":["url","html","json"],"required":[],"primary":"url","image":null,"title":"Html 2 Vid","kind":"video","resp":["success","videoUrl","meta"]};

export default {
  name: "html-2-vid",
  aliases: ["html2vid"],
  description: "Html 2 Vid (API tools) · 3 versi",
  example: "html-2-vid <url> --v 3",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
