// @generated wudysoft-api — /api/news/idn (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"news/idn","name":"idn","params":["action","slug","q","username","uuidStreamer","uuid","query","type","keyword","country","province","countrySlug","city","provinceSlug","title","category","platformShare","section","slugArticle"],"required":["action"],"actions":["get_streams","stream_detail","search_it","get_news","f_profile","f_streams","f_headline","f_related","f_top_all","f_top_slug","f_lives","f_plus","f_categories","detailed","search"],"options":{"action":["get_streams","stream_detail","search_it","get_news","f_profile","f_streams","f_headline","f_related","f_top_all","f_top_slug","f_lives","f_plus","f_categories","detailed","search"]},"primary":"query","image":null,"title":"Idn","resp":["action"]};

export default {
  name: "idn",
  aliases: [],
  description: "Idn (API news)",
  example: "idn <query>",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
