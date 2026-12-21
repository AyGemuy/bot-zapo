// @generated wudysoft-api — /api/news/tempo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"news/tempo","name":"tempo","versions":[1,2],"params":["action","q","tag","id","kanal_name","sub_kanal","id_edition","type","rubrik","alias_rubrik","edition","kanal","id_article","month","year"],"required":[],"actions":["home","kanal_topbar","foto_list","video_list","podcast_list","manfaat","paket","plus_home","koran_home","majalah","privasi","syarat","kanal_home","kanal","kanal_menu","indeks","populer","reporter","edisi_latest","edisi_list","edisi_home","edisi_home2","edisi_editor","cari","edisi_cari","tag","edisi_tag"],"options":{"action":["home","kanal_topbar","foto_list","video_list","podcast_list","manfaat","paket","plus_home","koran_home","majalah","privasi","syarat","kanal_home","kanal","kanal_menu","indeks","populer","reporter","edisi_latest","edisi_list","edisi_home","edisi_home2","edisi_editor","cari","edisi_cari","tag","edisi_tag"]},"primary":"q","image":null,"title":"Tempo","kind":"text","resp":["status","action","message"]};

export default {
  name: "tempo",
  aliases: [],
  description: "Tempo (API news) · 2 versi",
  example: "tempo <q> --v 2",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
