// @generated wudysoft-api — /api/download/moj (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/moj","name":"moj","params":["action","q","lang","limit","range","raw","pipe"],"required":["action"],"actions":["search","search_posts","search_series","search_tags","search_users","autocomplete","feed","post","stream","tag_feed","session"],"options":{"action":["search","search_posts","search_series","search_tags","search_users","autocomplete","feed","post","stream","tag_feed","session"]},"primary":"q","image":null,"title":"Moj","resp":["action"]};

export default {
  name: "moj",
  aliases: [],
  description: "Moj (API download)",
  example: "moj <q>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
