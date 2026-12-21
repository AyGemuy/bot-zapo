// @generated wudysoft-api — /api/film/movie-box
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/movie-box","name":"moviebox","versions":[1,2],"v":{"1":{"params":["action","keyword","subject_id","detail_path","id","tab_id","found_action"],"required":["action","found_action"],"actions":["home","search_subj","tabs","everyone_search","trending","detail_rec","detail","play","caption","download","tab_op","ranking"],"resp":["action"]},"2":{"params":["action","query","id","found_action"],"required":["action","found_action"],"actions":["home","search","search_v2","detail","season","play_info","resource","captions"],"kind":"data","resp":["action","data"]}},"params":["action","query","id","found_action"],"required":["action","found_action"],"actions":["home","search","search_v2","detail","season","play_info","resource","captions"],"primary":"found_action","image":null,"title":"Movie Box","kind":"data","resp":["action","data"]};

export default {
  name: "moviebox",
  aliases: ["movie-box"],
  description: "Movie Box (API film) · 2 versi",
  example: "moviebox <found_action> --v 2",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
