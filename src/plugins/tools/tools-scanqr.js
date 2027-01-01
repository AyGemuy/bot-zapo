// @generated wudysoft-api — /api/tools/scanqr
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/scanqr","name":"tools-scanqr","versions":[1,2],"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Scanqr","kind":"data","resp":["result"]};

export default {
  name: "tools-scanqr",
  aliases: ["toolsscanqr"],
  description: "Scanqr (API tools) · 2 versi",
  example: "tools-scanqr <url> --v 2",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
