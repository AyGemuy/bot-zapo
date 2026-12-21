// @generated wudysoft-api — /api/tools/code-convert
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/code-convert","name":"tools-code-convert","versions":[1,2],"v":{"1":{"params":["code"],"required":["code"],"kind":"data","resp":["output","error"]},"2":{"params":["code"],"required":["code"],"kind":"data","resp":["output"]}},"params":["code"],"required":["code"],"primary":"code","image":null,"title":"Code Convert","kind":"data","resp":["output"]};

export default {
  name: "tools-code-convert",
  aliases: ["toolscodeconvert"],
  description: "Code Convert (API tools) · 2 versi",
  example: "tools-code-convert <code> --v 2",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
