// @generated wudysoft-api — /api/tools/obfuscate/php
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/obfuscate/php","name":"obfuscate-php","versions":[1,2,3,4,5,6],"v":{"1":{"params":["code"],"required":["code"],"kind":"data","resp":["result","length"]},"2":{"params":["code"],"required":["code"],"kind":"data","resp":["result","length"]},"3":{"params":["code"],"required":["code"],"kind":"data","resp":["result","length"]},"4":{"params":["code"],"required":["code"],"kind":"data","resp":["result","length","warnings"]},"5":{"params":["code"],"required":["code"],"kind":"data","resp":["result","length"]},"6":{"params":["code"],"required":["code"],"kind":"data","resp":["result","length"]}},"params":["code"],"required":["code"],"primary":"code","image":null,"title":"Obfuscate Php","kind":"data","resp":["result","length"]};

export default {
  name: "obfuscate-php",
  aliases: ["obfuscatephp"],
  description: "Obfuscate Php (API tools) · 6 versi",
  example: "obfuscate-php <code> --v 6",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
