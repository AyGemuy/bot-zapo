// @generated wudysoft-api — /api/search/mahasiswa
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/mahasiswa","name":"mahasiswa","versions":[1,2],"v":{"1":{"params":["nama"],"required":["nama"],"kind":"data","resp":["result"]},"2":{"params":["nama"],"required":["nama"],"kind":"data","resp":["result"]}},"params":["nama"],"required":["nama"],"primary":"nama","image":null,"title":"Mahasiswa","kind":"data","resp":["result"]};

export default {
  name: "mahasiswa",
  aliases: [],
  description: "Mahasiswa (API search) · 2 versi",
  example: "mahasiswa <nama> --v 2",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
