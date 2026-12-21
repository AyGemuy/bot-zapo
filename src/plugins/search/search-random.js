// @generated wudysoft-api — /api/search/random
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/random","name":"search-random","params":["action","query","url","page"],"required":["action"],"actions":["tiktok","sfile","apkmirror","musixmatch","chord","xPanas","wikiMedia","soundCloude","ringTone","playStore","tixID","bukaLapak","acaraNow","jadwal_Sepakbola","JadwalTV","Steam","Steam_Detail","WattPad","linkWa","kbbi","Nomina","KodePos","listHero","hero","wallpaperHd"],"options":{"action":["tiktok","sfile","apkmirror","musixmatch","chord","xPanas","wikiMedia","soundCloude","ringTone","playStore","tixID","bukaLapak","acaraNow","jadwal_Sepakbola","JadwalTV","Steam","Steam_Detail","WattPad","linkWa","kbbi","Nomina","KodePos","listHero","hero","wallpaperHd"]},"primary":"query","image":null,"title":"Random","kind":"data","resp":["success","results"]};

export default {
  name: "search-random",
  aliases: ["searchrandom"],
  description: "Random (API search)",
  example: "search-random <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
