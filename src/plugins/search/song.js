// @generated wudysoft-api — /api/search/song (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/song","name":"song","versions":[1,2],"v":{"1":{"params":["action","q","track","url"],"required":["action"],"actions":["search","download"]},"2":{"params":["action","q","url","title"],"required":["action"],"actions":["search","download","lyrics"],"resp":["status","action"]}},"params":["action","q","url","title"],"required":["action"],"actions":["search","download","lyrics"],"primary":"q","image":null,"title":"Song","resp":["status","action"]};

export default {
  name: "song",
  aliases: [],
  description: "Song (API search) · 2 versi",
  example: "song <q> --v 2",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
