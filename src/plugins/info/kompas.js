// @generated wudysoft-api — /api/news/kompas (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"news/kompas","name":"kompas","versions":[1,2],"params":["action"],"required":[],"actions":["channels","home","channel","subchannel","indeks","terpopuler","headline","latest","topik_pilihan","search","tag","detail","videos","clips","video_detail","photos","photo_detail","kolom","kolumnis","author_profile","cuaca","jadwal_sholat","sitemap","most_commented"],"options":{"action":["channels","home","channel","subchannel","indeks","terpopuler","headline","latest","topik_pilihan","search","tag","detail","videos","clips","video_detail","photos","photo_detail","kolom","kolumnis","author_profile","cuaca","jadwal_sholat","sitemap","most_commented"]},"primary":null,"image":null,"title":"Kompas","resp":["action"]};

export default {
  name: "kompas",
  aliases: [],
  description: "Kompas (API news) · 2 versi",
  example: "kompas --v 2",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
