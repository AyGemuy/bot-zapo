// @generated wudysoft-api — /api/maker/quozio
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/quozio","name":"quozio","params":["author","message","templateIndex"],"required":[],"primary":"message","image":null,"title":"Quozio","kind":"image","resp":["imageUrl","message"]};

export default {
  name: "quozio",
  aliases: [],
  description: "Quozio (API maker)",
  example: "quozio <message>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
