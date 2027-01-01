// @generated wudysoft-api — /api/anime/manga-toon
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/manga-toon","name":"manga-toon","params":["action"],"required":["action"],"actions":["home","suggestions","detail","episodes","series","share_text","dl_episodes","autocomplete","search","search_authors","search_topics","search_posts","rank_filters","rank_tags","chapter","segment_infos","dl_all","comments","hot_topics","community_cats","community_topics","novel_char","dialogue_char"],"options":{"action":["home","suggestions","detail","episodes","series","share_text","dl_episodes","autocomplete","search","search_authors","search_topics","search_posts","rank_filters","rank_tags","chapter","segment_infos","dl_all","comments","hot_topics","community_cats","community_topics","novel_char","dialogue_char"]},"primary":null,"image":null,"title":"Manga Toon","kind":"data","resp":["status","action","result"]};

export default {
  name: "manga-toon",
  aliases: [],
  description: "Manga Toon (API anime)",
  example: "manga-toon",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
