// @generated wudysoft-api — /api/tools/imgedit
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/imgedit","name":"imgedit","params":["action"],"required":[],"primary":null,"image":null,"title":"Imgedit","kind":"data","resp":["success","result"]};

export default {
  name: "imgedit",
  aliases: [],
  description: "Imgedit (API tools)",
  example: "imgedit",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
