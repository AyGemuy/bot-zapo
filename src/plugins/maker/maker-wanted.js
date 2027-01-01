// @generated wudysoft-api — /api/maker/wanted
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/wanted","name":"maker-wanted","versions":[1,2],"params":["imageUrl"],"required":["imageUrl"],"primary":null,"image":"imageUrl","title":"Wanted","kind":"text","resp":["success","result","sid","error","message"]};

export default {
  name: "maker-wanted",
  aliases: ["makerwanted"],
  description: "Wanted (API maker) · 2 versi",
  example: "maker-wanted --v 2",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
