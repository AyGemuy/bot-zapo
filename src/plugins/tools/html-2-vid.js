// @generated wudysoft-api — /api/tools/html-2-vid
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/html-2-vid","name":"html-2-vid","versions":[1,2,3],"params":["html","json","url"],"required":[],"primary":"url","image":null,"title":"Html 2 Vid","kind":"video","resp":["success","data","videoUrl","meta"]};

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
