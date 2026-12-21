// @generated wudysoft-api — /api/film/drama-box (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/drama-box","name":"drama-box","versions":[1,2],"params":["action","keyword","book_id","chapter_ids","query","bookId","url"],"required":[],"actions":["bootstrap","theater","recommend","search","search_idx","chapters","detail","batch_dl","browse","book_detail_v2","categories","get_token","latest","trending","search_v2","stream","download"],"options":{"action":["bootstrap","theater","recommend","search","search_idx","chapters","detail","batch_dl","browse","book_detail_v2","categories","get_token","latest","trending","search_v2","stream","download"]},"primary":"query","image":null,"title":"Drama Box"};

export default {
  name: "drama-box",
  aliases: ["film-dramabox","filmdramabox"],
  description: "Drama Box (API film) · 2 versi",
  example: "drama-box <query> --v 2",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
