// @generated wudysoft-api — /api/maker/welcome
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/welcome","name":"maker-welcome","versions":[1],"v":{"1":{"params":[],"required":[],"kind":"image"}},"params":[],"required":[],"primary":null,"image":null,"title":"Welcome","kind":"image"};

export default {
  name: "maker-welcome",
  aliases: ["makerwelcome"],
  description: "Welcome (API maker) · 1 versi",
  example: "maker-welcome --v 1",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
