// @generated wudysoft-api — /api/film/drama-box (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/drama-box","name":"film-dramabox","versions":[1,2],"v":{"1":{"params":["action","keyword","book_id","chapter_ids"],"required":["action"],"actions":["bootstrap","theater","recommend","search","search_idx","chapters","detail","batch_dl","browse","book_detail_v2","categories","get_token"]},"2":{"params":["action","query","bookId","url"],"required":[],"actions":["latest","trending","search_v2","stream","search","detail","download"]}},"params":["action","query","bookId","url"],"required":[],"actions":["latest","trending","search_v2","stream","search","detail","download"],"primary":"query","image":null,"title":"Drama Box"};

export default {
  name: "film-dramabox",
  aliases: ["filmdramabox","drama-box"],
  description: "Drama Box (API film) · 2 versi",
  example: "film-dramabox <query> --v 2",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
