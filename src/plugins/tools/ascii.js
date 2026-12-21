// @generated wudysoft-api — /api/tools/ascii
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/ascii","name":"ascii","versions":[1],"v":{"1":{"params":["input"],"required":["input"],"kind":"text","resp":["success","result","message"]}},"params":["input"],"required":["input"],"primary":"input","image":null,"title":"Ascii","kind":"text","resp":["success","result","message"]};

export default {
  name: "ascii",
  aliases: [],
  description: "Ascii (API tools) · 1 versi",
  example: "ascii <input> --v 1",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
