// @generated wudysoft-api — /api/sound/voice-changer
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"sound/voice-changer","name":"voice-changer","versions":[1,2],"params":["audio","action","page","voice","voice_id","tone_id","url","file"],"required":[],"actions":["list","generate"],"options":{"action":["list","generate"]},"primary":"url","image":null,"title":"Voice Changer","kind":"data","resp":["status","result","action"]};

export default {
  name: "voice-changer",
  aliases: [],
  description: "Voice Changer (API sound) · 2 versi",
  example: "voice-changer <url> --v 2",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
