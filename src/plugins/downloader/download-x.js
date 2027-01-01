// @generated wudysoft-api — /api/download/x (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/x","name":"download-x","params":["action","q"],"required":["action"],"actions":["stalk","about","followers","following","timeline","media","articles","detail","thread","conversation","reposters","quotes","download","download_all","trends","search","search_users","typeahead","search_experimental","rss","meta","oembed","resolve_id","capabilities"],"options":{"action":["stalk","about","followers","following","timeline","media","articles","detail","thread","conversation","reposters","quotes","download","download_all","trends","search","search_users","typeahead","search_experimental","rss","meta","oembed","resolve_id","capabilities"]},"primary":"q","image":null,"title":"X","resp":["action"]};

export default {
  name: "download-x",
  aliases: ["downloadx"],
  description: "X (API download)",
  example: "download-x <q>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
