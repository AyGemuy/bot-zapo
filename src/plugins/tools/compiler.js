// @generated wudysoft-api — /api/tools/compiler (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/compiler","name":"compiler","versions":[1,2,3,4,5,6,7,8,9,10],"v":{"1":{"params":["code"],"required":["code"]},"2":{"params":["code"],"required":["code"]},"3":{"params":["code"],"required":["code"],"kind":"text","resp":["error","available","message"]},"4":{"params":["code"],"required":["code"]},"5":{"params":["code"],"required":["code"],"kind":"data","resp":["output"]},"6":{"params":["code"],"required":["code"],"kind":"data","resp":["output","error"]},"7":{"params":["code"],"required":["code"],"kind":"data","resp":["success","output","error"]},"8":{"params":["code"],"required":["code"]},"9":{"params":["code"],"required":["code"],"kind":"data","resp":["language","status","result"]},"10":{"params":["code"],"required":["code"]}},"params":["code"],"required":["code"],"primary":"code","image":null,"title":"Compiler"};

export default {
  name: "compiler",
  aliases: [],
  description: "Compiler (API tools) · 10 versi",
  example: "compiler <code> --v 10",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
