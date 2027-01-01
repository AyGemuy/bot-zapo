// @generated wudysoft-api — /api/anime/otaku-desu
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/otaku-desu","name":"otaku-desu","versions":[1,2,3],"params":["action","slug","q","url","page","id","query","mirrorId","raw","range"],"required":[],"actions":["home","list","schedule","ongoing","complete","genres","genre","search","detail","episode","batch","animeByGenre","batchAnime","completeAnimeList","detailAnime","epsAnime","epsMirror","onGoingAnimeList","catalogue","movies","upcoming","top","list_all","season","episodes","stream","sitemap","app_info"],"options":{"action":["home","list","schedule","ongoing","complete","genres","genre","search","detail","episode","batch","animeByGenre","batchAnime","completeAnimeList","detailAnime","epsAnime","epsMirror","onGoingAnimeList","catalogue","movies","upcoming","top","list_all","season","episodes","stream","sitemap","app_info"]},"primary":"query","image":null,"title":"Otaku Desu","kind":"data","resp":["action","success","results"]};

export default {
  name: "otaku-desu",
  aliases: [],
  description: "Otaku Desu (API anime) · 3 versi",
  example: "otaku-desu <query> --v 3",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
