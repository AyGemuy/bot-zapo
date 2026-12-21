// @generated wudysoft-api — /api/anime/otaku-desu
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/otaku-desu","name":"otaku-desu","versions":[1,2],"v":{"1":{"params":["action","slug","q","url"],"required":["action"],"actions":["home","list","schedule","ongoing","complete","genres","genre","search","detail","episode","batch"],"resp":["action"]},"2":{"params":["action","page","id","query","mirrorId"],"required":[],"actions":["animeByGenre","batchAnime","completeAnimeList","detailAnime","epsAnime","epsMirror","genre","home","onGoingAnimeList","schedule","search"],"kind":"data","resp":["success","results"]}},"params":["action","page","id","query","mirrorId"],"required":[],"actions":["animeByGenre","batchAnime","completeAnimeList","detailAnime","epsAnime","epsMirror","genre","home","onGoingAnimeList","schedule","search"],"primary":"query","image":null,"title":"Otaku Desu","kind":"data","resp":["success","results"]};

export default {
  name: "otaku-desu",
  aliases: [],
  description: "Otaku Desu (API anime) · 2 versi",
  example: "otaku-desu <query> --v 2",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
