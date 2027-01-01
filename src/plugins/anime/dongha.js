// @generated wudysoft-api — /api/anime/dongha (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/dongha","name":"dongha","params":["action","limit","token","access_token","raw"],"required":["action"],"actions":["home","search","detail","series","episodes","episode","stream","subtitles","subtitle_vtt","latest","catalog","filters","settings","login","login_google","refresh","me","asset"],"options":{"action":["home","search","detail","series","episodes","episode","stream","subtitles","subtitle_vtt","latest","catalog","filters","settings","login","login_google","refresh","me","asset"]},"primary":null,"image":null,"title":"Dongha","resp":["action"]};

export default {
  name: "dongha",
  aliases: [],
  description: "Dongha (API anime)",
  example: "dongha",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
