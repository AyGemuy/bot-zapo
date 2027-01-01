// @generated wudysoft-api — /api/search/lyrics
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/lyrics","name":"search-lyrics","versions":[1,2,3,4,5,6,7,8,9,10,11,12,13,14],"params":["action","query","url","q","id","artistId","topicId","artist","title","type","search"],"required":[],"actions":["search","lyrics","find","topics","songs","info","song","phrases","youtube","yt","detail","reg_dev","request"],"options":{"action":["search","lyrics","find","topics","songs","info","song","phrases","youtube","yt","detail","reg_dev","request"]},"primary":"query","image":null,"title":"Lyrics","kind":"text","resp":["result","song","lyrics","query","tracks","current_page","has_more","action","track"]};

export default {
  name: "search-lyrics",
  aliases: ["searchlyrics"],
  description: "Lyrics (API search) · 14 versi",
  example: "search-lyrics <query> --v 14",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
