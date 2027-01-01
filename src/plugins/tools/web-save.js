// @generated wudysoft-api — /api/tools/web/save
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/web/save","name":"web-save","versions":[1,2,3,4],"params":["url","rename","structure","altAlgo","mobile","output"],"required":["url"],"primary":"url","image":null,"title":"Web Save","kind":"data","resp":["link","result","media","url"]};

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
