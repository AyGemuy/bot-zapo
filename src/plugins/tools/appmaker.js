// @generated wudysoft-api — /api/tools/app-maker
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/app-maker","name":"appmaker","params":["action","appId"],"required":[],"actions":["create","check"],"primary":null,"image":null,"title":"App Maker","kind":"text","resp":["success","appId","message","downloadUrl","data","error"]};

export default {
  name: "appmaker",
  aliases: ["app-maker"],
  description: "App Maker (API tools)",
  example: "appmaker",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
