// @generated wudysoft-api — /api/film/movie-box
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/movie-box","name":"movie-box","versions":[1,2],"params":["action","found_action","keyword","subject_id","detail_path","id","tab_id","query"],"required":["action","found_action"],"actions":["home","search_subj","tabs","everyone_search","trending","detail_rec","detail","play","caption","download","tab_op","search","search_v2","season","play_info","resource","captions"],"options":{"action":["home","search_subj","tabs","everyone_search","trending","detail_rec","detail","play","caption","download","tab_op","search","search_v2","season","play_info","resource","captions"]},"primary":"found_action","image":null,"title":"Movie Box","kind":"data","resp":["action","data"]};

export default {
  name: "movie-box",
  aliases: ["moviebox"],
  description: "Movie Box (API film) · 2 versi",
  example: "movie-box <found_action> --v 2",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
