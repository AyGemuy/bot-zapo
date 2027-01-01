// @generated wudysoft-api — /api/tools/web2app
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/web2app","name":"tools-web2app","versions":[1,2,3,4,5,6],"params":["action","url","state","app_id","id"],"required":[],"actions":["create","status","generate"],"options":{"action":["create","status","generate"]},"primary":"url","image":null,"title":"Web2app","kind":"data","resp":["success","action","status","result"]};

export default {
  name: "tools-web2app",
  aliases: ["toolsweb2app"],
  description: "Web2app (API tools) · 6 versi",
  example: "tools-web2app <url> --v 6",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
