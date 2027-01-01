// @generated wudysoft-api — /api/nsfw/nekopoi
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"nsfw/nekopoi","name":"nsfw-nekopoi","versions":[1,2,3,4],"params":["action","query","id","url","category","letter","type","genre","keyword","page","limit","range"],"required":["action"],"actions":["home","category","search","detail","watch","recent","latest","genre_list","comingsoon","all","indeks","genre","series","episode","popular","genres","series_list"],"options":{"action":["home","category","search","detail","watch","recent","latest","genre_list","comingsoon","all","indeks","genre","series","episode","popular","genres","series_list"]},"primary":"query","image":null,"title":"Nekopoi","kind":"data","resp":["status","action","result"]};

export default {
  name: "nsfw-nekopoi",
  aliases: ["nsfwnekopoi"],
  description: "Nekopoi (API nsfw) · 4 versi",
  example: "nsfw-nekopoi <query> --v 4",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
