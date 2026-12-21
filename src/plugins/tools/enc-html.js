// @generated wudysoft-api — /api/tools/enc/html
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/enc/html","name":"enc-html","versions":[1],"v":{"1":{"params":["html"],"required":["html"],"kind":"data","resp":["result"]}},"params":["html"],"required":["html"],"primary":"html","image":null,"title":"Enc Html","kind":"data","resp":["result"]};

export default {
  name: "enc-html",
  aliases: ["enchtml"],
  description: "Enc Html (API tools) · 1 versi",
  example: "enc-html <html> --v 1",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
