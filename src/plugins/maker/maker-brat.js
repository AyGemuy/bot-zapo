// @generated wudysoft-api — /api/maker/brat
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/brat","name":"maker-brat","versions":[1,2,3,4,5,6,7],"v":{"1":{"params":["text","host"],"required":["text"],"kind":"image"},"2":{"params":["text","fontSize","blur"],"required":[],"kind":"image"},"3":{"params":["text"],"required":["text"],"kind":"image"},"4":{"params":["text"],"required":["text"],"kind":"image"},"5":{"params":["text"],"required":["text"],"kind":"image"},"6":{"params":["text"],"required":["text"],"kind":"image"},"7":{"params":[],"required":[],"kind":"image"}},"params":[],"required":[],"primary":null,"image":null,"title":"Brat","kind":"image"};

export default {
  name: "maker-brat",
  aliases: ["makerbrat"],
  description: "Brat (API maker) · 7 versi",
  example: "maker-brat --v 7",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
