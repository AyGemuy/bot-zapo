// @generated wudysoft-api — /api/tools/web/save
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/web/save","name":"web-save","versions":[1,2,3,4],"v":{"1":{"params":["url","rename","structure","altAlgo","mobile","output"],"required":["url"],"method":"get","kind":"data","resp":["link"]},"2":{"params":["url"],"required":[]},"3":{"params":["url"],"required":["url"],"kind":"data","resp":["result"]},"4":{"params":["url"],"required":[],"kind":"data","resp":["media","url"]}},"params":["url"],"required":[],"primary":"url","image":null,"title":"Web Save","kind":"data","resp":["media","url"]};

export default {
  name: "web-save",
  aliases: ["websave"],
  description: "Web Save (API tools) · 4 versi",
  example: "web-save <url> --v 4",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
