// @generated wudysoft-api — /api/sound/my-instants
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"sound/my-instants","name":"my-instants","params":["action","category","slug","query","url","id"],"required":["action"],"actions":["home","trending","recent","categories","category","search","detail"],"options":{"action":["home","trending","recent","categories","category","search","detail"]},"primary":"query","image":null,"title":"My Instants","kind":"data","resp":["status","action","results","result"]};

export default {
  name: "my-instants",
  aliases: [],
  description: "My Instants (API sound)",
  example: "my-instants <query>",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
