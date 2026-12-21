// @generated wudysoft-api — /api/tools/short-link (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/short-link","name":"short-link","versions":[1,2,3,4,5,6,7,8,9,10],"v":{"1":{"params":["url","type"],"required":[],"kind":"data","resp":["result"]},"2":{"params":["url"],"required":["url"],"kind":"data","resp":["result"]},"3":{"params":["url"],"required":["url"],"kind":"data","resp":["result","id","created","updated","error"]},"4":{"params":["url"],"required":["url"],"kind":"data","resp":["id","url","qr","stats"]},"5":{"params":["url"],"required":["url"]},"6":{"params":["url"],"required":["url"]},"7":{"params":["url"],"required":["url"],"kind":"data","resp":["url"]},"8":{"params":["url"],"required":["url"],"kind":"data","resp":["success","result"]},"9":{"params":["url"],"required":["url"],"kind":"data","resp":["result","success","alias","error"]},"10":{"params":["url"],"required":["url"],"resp":["success","original","short","stats","error"]}},"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Short Link","resp":["success","original","short","stats","error"]};

export default {
  name: "short-link",
  aliases: ["shortlink"],
  description: "Short Link (API tools) · 10 versi",
  example: "short-link <url> --v 10",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
