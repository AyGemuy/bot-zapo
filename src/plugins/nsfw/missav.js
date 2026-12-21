// @generated wudysoft-api — /api/nsfw/missav (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"nsfw/missav","name":"missav","params":["action","dvd_id","dvdId","recomm_id","recommId","user_id","userId"],"required":["action"],"actions":["home","recent_update","new_releases","uncensored_leak","english_subtitle","today_hot","weekly_hot","monthly_hot","studio_videos","search","detail","genre_list","actress_list","maker_list","category_detail"],"options":{"action":["home","recent_update","new_releases","uncensored_leak","english_subtitle","today_hot","weekly_hot","monthly_hot","studio_videos","search","detail","genre_list","actress_list","maker_list","category_detail"]},"primary":null,"image":null,"title":"Missav","resp":["status","action"]};

export default {
  name: "missav",
  aliases: [],
  description: "Missav (API nsfw)",
  example: "missav",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
