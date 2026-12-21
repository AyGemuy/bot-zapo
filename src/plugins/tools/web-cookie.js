// @generated wudysoft-api — /api/tools/web/cookie
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/web/cookie","name":"web-cookie","versions":[1,2],"v":{"1":{"params":["url"],"required":["url"]},"2":{"params":["url"],"required":["url"],"kind":"data","resp":["result"]}},"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Web Cookie","kind":"data","resp":["result"]};

export default {
  name: "web-cookie",
  aliases: ["webcookie"],
  description: "Web Cookie (API tools) · 2 versi",
  example: "web-cookie <url> --v 2",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
