// @generated wudysoft-api — /api/tools/html-2-img
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/html-2-img","name":"html-2-img","versions":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26],"params":["html"],"required":[],"primary":"html","image":null,"title":"Html 2 Img","kind":"data","resp":["url","apiUrl","meta","ok","data","error","fileName","outputFormat"]};

export default {
  name: "html-2-img",
  aliases: ["tools-html2img","toolshtml2img"],
  description: "Html 2 Img (API tools) · 26 versi",
  example: "html-2-img <html> --v 26",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
