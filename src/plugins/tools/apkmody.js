// @generated wudysoft-api — /api/apps/apkmody
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"apps/apkmody","name":"apkmody","params":["action","query","url"],"required":["action"],"actions":["search","detail","download"],"options":{"action":["search","detail","download"]},"primary":"query","image":null,"title":"Apkmody","kind":"data","resp":["success","result"]};

export default {
  name: "apkmody",
  aliases: [],
  description: "Apkmody (API apps)",
  example: "apkmody <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
