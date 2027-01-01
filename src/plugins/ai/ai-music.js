// @generated wudysoft-api — /api/ai/music
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/music","name":"ai-music","versions":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52],"params":["action","prompt","taskId","musicId","lyrics","ids","task_id","custom","description","theme_id","key","actionDef","gpt_description_prompt","token","email","username","name","artist","profile_image","cover_image","query","q","artist_id","id","audio_url","audio","song_id","voucher_code","user_id","request_id","music_id","youtube_url","state","type","voice","pureAudio","coverAudio","text","theme"],"required":[],"actions":["create","status","detail","lyrics","models","init_auth","generate","gen_lyrics","theme_list","theme_gen","register","wait_complete","list_keys","del_key","profile","credit","list_key","theme","app_config","guest_info","confirm_email_web","confirm_email","send_verification_otp","send_forgot_otp","verify_email_otp","login","google_login","reset_password","change_password","get_profile","update_profile","onboarding_info","update_onboarding_lang","update_fcm_token","cover","separate","genres","moods","prompts","separates","me","chat","info","account","credits","video","voice","mymusic","user","options","history","random_prompt","random_lyric","random_remark","upload","create_mv","list"],"options":{"action":["create","status","detail","lyrics","models","init_auth","generate","gen_lyrics","theme_list","theme_gen","register","wait_complete","list_keys","del_key","profile","credit","list_key","theme","app_config","guest_info","confirm_email_web","confirm_email","send_verification_otp","send_forgot_otp","verify_email_otp","login","google_login","reset_password","change_password","get_profile","update_profile","onboarding_info","update_onboarding_lang","update_fcm_token","cover","separate","genres","moods","prompts","separates","me","chat","info","account","credits","video","voice","mymusic","user","options","history","random_prompt","random_lyric","random_remark","upload","create_mv","list"]},"primary":"prompt","image":null,"title":"Music","kind":"audio","resp":["success","code","result","task_id","status","message","rawData","user_id","cookie","allSongs","allTaskStatuses","action"]};

export default {
  name: "ai-music",
  aliases: [],
  description: "Music (API ai) · 52 versi",
  example: "ai-music <prompt> --v 52",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
