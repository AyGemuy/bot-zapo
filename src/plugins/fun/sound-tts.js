// @generated wudysoft-api — /api/sound/tts
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"sound/tts","name":"sound-tts","versions":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66],"params":["action","query","text","voice","includeMetadata","lang","prompt","url","state","token","code","id","audio","rate","pitch","style","anime","slug","systemPrompt","gender","api_key","keys","raw","type","voiceId","model","speed","game"],"required":[],"actions":["search","create","list","model","tts","aivoice","register","generate","voice_list","voices","voice_models","tts_v2","tts_onboard","covers","cover_models","cover","history","reward","balance","filter","reg","detail","quota","clone","info","voice"],"options":{"action":["search","create","list","model","tts","aivoice","register","generate","voice_list","voices","voice_models","tts_v2","tts_onboard","covers","cover_models","cover","history","reward","balance","filter","reg","detail","quota","clone","info","voice"]},"primary":"prompt","image":null,"title":"Tts","kind":"audio","resp":["url","voice","result","success","count","voices","audio","metadata","status","action","error","token"]};

export default {
  name: "sound-tts",
  aliases: ["soundtts"],
  description: "Tts (API sound) · 66 versi",
  example: "sound-tts <prompt> --v 66",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
