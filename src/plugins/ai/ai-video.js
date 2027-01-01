// @generated wudysoft-api — /api/ai/video
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/video","name":"ai-video","versions":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54],"params":["action","prompt","imageUrl","task_id","type","key","apiMethodName","story","jobId","query","apiKey","imageInput","taskId","code","videoId","token","session","state","mode","media"],"required":[],"actions":["txt2vid","txt2img","enhance","status","img2vid","create","register","list_key","del_key","generate","chat","pexels","credits","check_session","upload","template","ts_lyrics","music_info","gen_music","lyric_info","gen_lyrics","v_val_info","v_validate","v_rec_info","v_check","up_cover","v_gen","vid_info"],"options":{"action":["txt2vid","txt2img","enhance","status","img2vid","create","register","list_key","del_key","generate","chat","pexels","credits","check_session","upload","template","ts_lyrics","music_info","gen_music","lyric_info","gen_lyrics","v_val_info","v_validate","v_rec_info","v_check","up_cover","v_gen","vid_info"]},"primary":"prompt","image":"imageUrl","title":"Video","kind":"video","resp":["success","code","error","data","result","task_id","status","message","rawData","action","raw","videoUrl"]};

export default {
  name: "ai-video",
  aliases: [],
  description: "Video (API ai) · 54 versi",
  example: "ai-video <prompt> --v 54",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
