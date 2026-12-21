// @generated wudysoft-api — /api/sound/voice-changer (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"sound/voice-changer","name":"voice-changer","versions":[1,2],"v":{"1":{"params":["audio"],"required":["audio"],"kind":"data","resp":["status","result"]},"2":{"params":["action","page","voice","voice_id","tone_id","audio","url","file"],"required":["action"],"actions":["list","generate"],"resp":["action"]}},"params":["action","page","voice","voice_id","tone_id","audio","url","file"],"required":["action"],"actions":["list","generate"],"primary":"url","image":null,"title":"Voice Changer","resp":["action"]};

export default {
  name: "voice-changer",
  aliases: [],
  description: "Voice Changer (API sound) · 2 versi",
  example: "voice-changer <url> --v 2",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
