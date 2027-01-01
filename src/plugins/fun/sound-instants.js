// @generated wudysoft-api — /api/sound/sound-instants
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"sound/sound-instants","name":"sound-instants","params":["action","id","query","q"],"required":["action"],"actions":["trending","editor_choice","just_added","popular","categories","category","detail","search","trending_searches","suggestions"],"options":{"action":["trending","editor_choice","just_added","popular","categories","category","detail","search","trending_searches","suggestions"]},"primary":"query","image":null,"title":"Sound Instants","kind":"data","resp":["status","action","results","result"]};

export default {
  name: "sound-instants",
  aliases: [],
  description: "Sound Instants (API sound)",
  example: "sound-instants <query>",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
