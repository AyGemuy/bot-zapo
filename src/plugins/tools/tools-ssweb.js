// @generated wudysoft-api — /api/tools/ssweb
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/ssweb","name":"tools-ssweb","versions":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26],"params":["url","v","type"],"required":["url"],"primary":"url","image":null,"title":"Ssweb","kind":"data","resp":["status","result"]};

export default {
  name: "tools-ssweb",
  aliases: ["toolsssweb"],
  description: "Ssweb (API tools) · 26 versi",
  example: "tools-ssweb <url> --v 26",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
