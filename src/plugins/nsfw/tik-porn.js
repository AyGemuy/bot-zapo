// @generated wudysoft-api — /api/nsfw/tik-porn (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"nsfw/tik-porn","name":"tik-porn","params":["action","s","q","query","videoid","video_id","video_ids","comment_id","tagid","tag_id","user_id","userid","slug"],"required":["action"],"actions":["guest","search","listing_search","video_info","related_videos","video_comments","read_video","share_video","videos_info","comment_replies","related_tag_videos","user_uploaded_videos","user_by_slug","pornstar_by_slug","producer_by_slug","tag_by_slug","action_by_slug","live_cams_by_slug","live_cam_by_slug"],"options":{"action":["guest","search","listing_search","video_info","related_videos","video_comments","read_video","share_video","videos_info","comment_replies","related_tag_videos","user_uploaded_videos","user_by_slug","pornstar_by_slug","producer_by_slug","tag_by_slug","action_by_slug","live_cams_by_slug","live_cam_by_slug"]},"primary":"query","image":null,"title":"Tik Porn"};

export default {
  name: "tik-porn",
  aliases: [],
  description: "Tik Porn (API nsfw)",
  example: "tik-porn <query>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
