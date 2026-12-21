// @generated wudysoft-api — /api/tools/breach
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/breach","name":"breach","versions":[1],"v":{"1":{"params":["input"],"required":["input"],"kind":"data","resp":["status","result","error"]}},"params":["input"],"required":["input"],"primary":"input","image":null,"title":"Breach","kind":"data","resp":["status","result","error"]};

export default {
  name: "breach",
  aliases: [],
  description: "Breach (API tools) · 1 versi",
  example: "breach <input> --v 1",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
