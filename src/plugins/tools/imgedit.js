// @generated wudysoft-api — /api/tools/imgedit
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/imgedit","name":"imgedit","params":["action","imageUrl","markUrl","maskUrl","imageUrls","content"],"required":[],"primary":"content","image":"imageUrl","title":"Imgedit","kind":"image","resp":["success","result"]};

export default {
  name: "imgedit",
  aliases: [],
  description: "Imgedit (API tools)",
  example: "imgedit <content>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
