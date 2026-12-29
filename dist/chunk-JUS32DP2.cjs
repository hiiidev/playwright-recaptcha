'use strict';

var chunkAB4UN5EV_cjs = require('./chunk-AB4UN5EV.cjs');
var promises = require('timers/promises');
var child_process = require('child_process');

// src/recaptchav2/index.ts
var recaptchav2_exports = {};
chunkAB4UN5EV_cjs.__export(recaptchav2_exports, {
  AsyncSolver: () => RecaptchaV2Solver,
  ELEMENT_TRANSLATIONS: () => ELEMENT_TRANSLATIONS,
  OBJECT_TRANSLATIONS: () => OBJECT_TRANSLATIONS,
  ORIGINAL_LANGUAGE_AUDIO: () => ORIGINAL_LANGUAGE_AUDIO,
  RecaptchaBox: () => RecaptchaBox,
  RecaptchaV2Solver: () => RecaptchaV2Solver,
  Solver: () => RecaptchaV2Solver,
  convertMp3ToFlac: () => convertMp3ToFlac,
  getTranslationsPattern: () => getTranslationsPattern,
  getTranslationsPrefixPattern: () => getTranslationsPrefixPattern,
  transcribeWithGoogle: () => transcribeWithGoogle
});

// src/recaptchav2/translations.ts
var ELEMENT_TRANSLATIONS = {
  im_not_a_robot: [
    "I'm not a robot",
    "\u042F \u043D\u0435 \u0440\u043E\u0431\u043E\u0442",
    "\u8FDB\u884C\u4EBA\u673A\u8EAB\u4EFD\u9A8C\u8BC1",
    "No soy un robot",
    "Je ne suis pas un robot",
    "Ich bin kein Roboter",
    "Ik ben geen robot",
    "Non sono un robot",
    "N\xE3o sou um rob\xF4",
    "\u79C1\u306F\u30ED\u30DC\u30C3\u30C8\u3067\u306F\u3042\u308A\u307E\u305B\u3093",
    "\uB85C\uBD07\uC774 \uC544\uB2D9\uB2C8\uB2E4",
    "\u6211\u4E0D\u662F\u6A5F\u5668\u4EBA",
    "T\xF4i kh\xF4ng ph\u1EA3i l\xE0 ng\u01B0\u1EDDi m\xE1y",
    "Nie jestem robotem",
    "Ben robot de\u011Filim",
    "\u0623\u0646\u0627 \u0644\u0633\u062A \u0628\u0631\u0646\u0627\u0645\u062C \u0631\u0648\u0628\u0648\u062A"
  ],
  get_an_audio_challenge: [
    "Get an audio challenge",
    "\u041F\u0440\u043E\u0439\u0442\u0438 \u0430\u0443\u0434\u0438\u043E\u0442\u0435\u0441\u0442",
    "\u6539\u7528\u97F3\u9891\u9A8C\u8BC1",
    "Obtener una pista sonora",
    "G\xE9n\xE9rer un test audio",
    "Audio-Captcha abrufen",
    "Een audio-uitdaging ophalen",
    "Verifica audio",
    "Receber um desafio de \xE1udio",
    "\u78BA\u8A8D\u7528\u306E\u6587\u5B57\u3092\u97F3\u58F0\u3068\u3057\u3066\u805E\u304F",
    "\uC74C\uC131 \uBCF4\uC548\uBB38\uC790 \uB4E3\uAE30",
    "\u6539\u7B54\u8A9E\u97F3\u7248\u672C\u9A57\u8B49\u6E2C\u8A66",
    "Obter teste de \xE1udio",
    "X\xE1c th\u1EF1c b\u1EB1ng \xE2m thanh",
    "W\u0142\u0105cz zadanie d\u017Awi\u0119kowe",
    "Sesli s\u0131nama al",
    "\u0627\u0644\u062D\u0635\u0648\u0644 \u0639\u0644\u0649 \u0627\u062E\u062A\u0628\u0627\u0631 \u062A\u062D\u0642\u0651\u0642 \u0635\u0648\u062A\u064A"
  ],
  get_a_visual_challenge: [
    "Get a visual challenge",
    "\u041F\u0440\u043E\u0439\u0442\u0438 \u0432\u0438\u0437\u0443\u0430\u043B\u044C\u043D\u044B\u0439 \u0442\u0435\u0441\u0442",
    "\u6539\u7528\u56FE\u7247\u9A8C\u8BC1",
    "Obtener una pista visual",
    "G\xE9n\xE9rer un test visuel",
    "Visuelles Captcha abrufen",
    "Een visuele uitdaging ophalen",
    "Verifica visiva",
    "Receber um desafio visual",
    "\u78BA\u8A8D\u7528\u306E\u6587\u5B57\u3092\u753B\u50CF\u3068\u3057\u3066\u8868\u793A",
    "\uC774\uBBF8\uC9C0 \uBCF4\uC548\uBB38\uC790 \uBCF4\uAE30",
    "\u6539\u7B54\u5716\u7247\u9A57\u8B49\u6E2C\u8A66",
    "Obter teste visual",
    "X\xE1c th\u1EF1c b\u1EB1ng h\xECnh \u1EA3nh",
    "W\u0142\u0105cz zadanie obrazkowe",
    "G\xF6rsel s\u0131nama al",
    "\u0627\u0644\u062D\u0635\u0648\u0644 \u0639\u0644\u0649 \u0627\u062E\u062A\u0628\u0627\u0631 \u062A\u062D\u0642\u0651\u0642 \u0628\u0635\u0631\u064A"
  ],
  get_a_new_challenge: [
    "Get a new challenge",
    "\u041E\u0431\u043D\u043E\u0432\u0438\u0442\u044C",
    "\u6362\u4E00\u4E2A\u65B0\u7684\u9A8C\u8BC1\u7801",
    "Obtener una pista nueva",
    "G\xE9n\xE9rer un nouveau test",
    "Neues Captcha abrufen",
    "Een nieuwe uitdaging ophalen",
    "Nuova verifica",
    "Receber outro desafio",
    "\u5225\u306E\u753B\u50CF\u3092\u8868\u793A",
    "\uBCF4\uC548\uBB38\uC790 \uC0C8\uB85C \uBC1B\uAE30",
    "\u63DB\u4E00\u500B\u9A57\u8B49\u6E2C\u8A66",
    "Obter novo teste",
    "X\xE1c th\u1EF1c l\u1EA1i",
    "Za\u0142aduj nowe zadanie",
    "Yeni s\u0131nama al",
    "\u0627\u0644\u062D\u0635\u0648\u0644 \u0639\u0644\u0649 \u0627\u062E\u062A\u0628\u0627\u0631 \u062A\u062D\u0642\u0651\u0642 \u062C\u062F\u064A\u062F"
  ],
  alternatively_download_audio_as_mp3: [
    "Alternatively, download audio as MP3",
    "\u0421\u043A\u0430\u0447\u0430\u0442\u044C MP3-\u0444\u0430\u0439\u043B",
    "\u6216\u8005\u4EE5 MP3 \u683C\u5F0F\u4E0B\u8F7D\u97F3\u9891",
    "Tambi\xE9n puedes descargar el audio en formato MP3",
    "Ou t\xE9l\xE9chargez le fichier audio au format MP3",
    "Audio als MP3 herunterladen",
    "Of download het geluid als MP3-bestand",
    "In alternativa, scarica l'audio come MP3",
    "Como alternativa, fa\xE7a o download do \xE1udio como MP3",
    "\u307E\u305F\u306F MP3 \u5F62\u5F0F\u3067\u97F3\u58F0\u3092\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9",
    "\uB610\uB294 \uC624\uB514\uC624\uB97C MP3\uB85C \uB2E4\uC6B4\uB85C\uB4DC\uD558\uC138\uC694",
    "\u60A8\u4E5F\u53EF\u4EE5\u4E0B\u8F09 MP3 \u97F3\u8A0A\u6A94\u6848",
    "Em alternativa, transfira o \xE1udio como MP3",
    "Ngo\xE0i ra, t\u1EA3i xu\u1ED1ng \xE2m thanh d\u01B0\u1EDBi d\u1EA1ng MP3",
    "Zamiast tego mo\u017Cesz pobra\u0107 plik audio w formacie MP3",
    "\u0130sterseniz ses klibini MP3 bi\xE7iminde indirin",
    "\u0628\u062F\u0644\u0627\u064B \u0645\u0646 \u0630\u0644\u0643\u060C \u064A\u0645\u0643\u0646 \u062A\u0646\u0632\u064A\u0644 \u0627\u0644\u0635\u0648\u062A \u0628\u062A\u0646\u0633\u064A\u0642 MP3"
  ],
  enter_what_you_hear: [
    "Enter what you hear",
    "\u0412\u0432\u0435\u0434\u0438\u0442\u0435 \u043F\u0440\u043E\u0437\u0432\u0443\u0447\u0430\u0432\u0448\u0438\u0435 \u0441\u043B\u043E\u0432\u0430",
    "\u8BF7\u8F93\u5165\u60A8\u542C\u5230\u7684\u5185\u5BB9",
    "Escribe lo que escuches",
    "Saisissez ce que vous entendez",
    "Geben Sie ein, was Sie h\xF6ren",
    "Geef op wat je hoort",
    "Inserisci quello che senti",
    "Digite o que voc\xEA ouve",
    "\u805E\u3053\u3048\u305F\u3068\u304A\u308A\u306B\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044",
    "\uB4E4\uB9AC\uB294 \uB300\uB85C \uC785\uB825\uD558\uC138\uC694",
    "\u8F38\u5165\u807D\u5230\u7684\u5167\u5BB9",
    "Introduza o que ouve",
    "Nh\u1EADp n\u1ED9i dung b\u1EA1n nghe th\u1EA5y",
    "Wpisz to, co s\u0142yszysz",
    "Duydu\u011Funuzu girin",
    "\u064A\u064F\u0631\u062C\u0649 \u0625\u062F\u062E\u0627\u0644 \u0627\u0644\u0631\u0645\u0632 \u0627\u0644\u0645\u0633\u0645\u0648\u0639"
  ],
  skip: [
    "Skip",
    "\u041F\u0440\u043E\u043F\u0443\u0441\u0442\u0438\u0442\u044C",
    "\u8DF3\u8FC7",
    "Saltar",
    "Ignorer",
    "\xDCberspringen",
    "Overslaan",
    "Salta",
    "Pular",
    "\u30B9\u30AD\u30C3\u30D7",
    "\uAC74\uB108\uB6F0\uAE30",
    "\u7565\u904E",
    "Ignorar",
    "B\u1ECF qua",
    "Pomi\u0144",
    "Atla",
    "\u062A\u062E\u0637\u064A"
  ],
  next: [
    "Next",
    "\u0414\u0430\u043B\u0435\u0435",
    "\u4E0B\u4E00\u4E2A",
    "Siguiente",
    "Suivant",
    "Weiter",
    "Volgende",
    "Avanti",
    "Avan\xE7ar",
    "\u6B21\u3078",
    "\uB2E4\uC74C",
    "\u4E0B\u4E00\u500B",
    "Seguinte",
    "Ti\u1EBFp theo",
    "Dalej",
    "Sonraki",
    "\u0627\u0644\u062A\u0627\u0644\u064A"
  ],
  verify: [
    "Verify",
    "\u041F\u043E\u0434\u0442\u0432\u0435\u0440\u0434\u0438\u0442\u044C",
    "\u9A8C\u8BC1",
    "Verificar",
    "Valider",
    "Best\xE4tigen",
    "Verifi\xEBren",
    "Verifica",
    "Verificar",
    "\u78BA\u8A8D",
    "\uD655\uC778",
    "\u9A57\u8B49",
    "Validar",
    "X\xE1c minh",
    "Zweryfikuj",
    "Do\u011Frula",
    "\u062A\u0623\u0643\u064A\u062F"
  ],
  try_again_later: [
    "Try again later",
    "\u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435 \u043F\u043E\u043F\u044B\u0442\u043A\u0443 \u043F\u043E\u0437\u0436\u0435",
    "\u7A0D\u540E\u91CD\u8BD5",
    "Int\xE9ntalo de nuevo m\xE1s tarde",
    "R\xE9essayez plus tard",
    "Sp\xE4ter noch einmal versuchen",
    "Probeer het later opnieuw",
    "Riprova pi\xF9 tardi",
    "Tente novamente mais tarde",
    "\u3057\u3070\u3089\u304F\u3057\u3066\u304B\u3089\u3082\u3046\u4E00\u5EA6\u304A\u8A66\u3057\u304F\u3060\u3055\u3044",
    "\uB098\uC911\uC5D0 \uB2E4\uC2DC \uC2DC\uB3C4\uD574 \uC8FC\uC138\uC694",
    "\u8ACB\u7A0D\u5F8C\u518D\u8A66",
    "Tente mais tarde",
    "Th\u1EED l\u1EA1i sau",
    "Spr\xF3buj ponownie p\xF3\u017Aniej",
    "Daha sonra tekrar deneyin",
    "\u0625\u0639\u0627\u062F\u0629 \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0629 \u0644\u0627\u062D\u0642\u064B\u0627"
  ],
  could_not_connect_to_recaptcha_service: [
    "Could not connect to the reCAPTCHA service",
    "\u041D\u0435 \u0443\u0434\u0430\u0435\u0442\u0441\u044F \u0441\u0432\u044F\u0437\u0430\u0442\u044C\u0441\u044F \u0441 \u0441\u0435\u0440\u0432\u0438\u0441\u043E\u043C reCAPTCHA",
    "\u65E0\u6CD5\u8FDE\u63A5\u5230 reCAPTCHA \u670D\u52A1",
    "No se ha podido establecer conexi\xF3n con el servicio reCAPTCHA",
    "Impossible d'\xE9tablir une connexion avec le service reCAPTCHA",
    "Es konnte keine Verbindung zum reCAPTCHA-Dienst hergestellt werden",
    "Er kan geen verbinding worden gemaakt met de reCAPTCHA-service",
    "Impossibile connettersi al servizio reCAPTCHA",
    "N\xE3o foi poss\xEDvel conectar-se ao servi\xE7o reCAPTCHA",
    "reCAPTCHA \u30B5\u30FC\u30D3\u30B9\u306B\u63A5\u7D9A\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F",
    "reCAPTCHA \uC11C\uBE44\uC2A4\uC5D0 \uC5F0\uACB0\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4",
    "\u7121\u6CD5\u9023\u81F3 reCAPTCHA \u670D\u52D9",
    "N\xE3o foi poss\xEDvel ligar ao servi\xE7o reCAPTCHA",
    "Kh\xF4ng th\u1EC3 k\u1EBFt n\u1ED1i v\u1EDBi d\u1ECBch v\u1EE5 reCAPTCHA",
    "Nie mo\u017Cna po\u0142\u0105czy\u0107 si\u0119 z us\u0142ug\u0105 reCAPTCHA",
    "reCAPTCHA hizmetiyle ba\u011Flant\u0131 kurulamad\u0131",
    "\u062A\u0639\u0630\u0651\u064E\u0631 \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u0628\u062E\u062F\u0645\u0629 reCAPTCHA"
  ],
  multiple_correct_solutions_required: [
    "Multiple correct solutions required - please solve more",
    "\u0412\u044B \u0434\u043E\u043B\u0436\u043D\u044B \u0432\u044B\u043F\u043E\u043B\u043D\u0438\u0442\u044C \u043D\u0435\u0441\u043A\u043E\u043B\u044C\u043A\u043E \u0437\u0430\u0434\u0430\u043D\u0438\u0439",
    "\u9700\u8981\u63D0\u4F9B\u591A\u4E2A\u6B63\u786E\u7B54\u6848 - \u8BF7\u56DE\u7B54\u66F4\u591A\u95EE\u9898",
    "Debes resolver m\xE1s captchas",
    "Veuillez effectuer d'autres tests (vous devez fournir plusieurs solutions correctes)",
    "Es sind mehrere richtige L\xF6sungen erforderlich. Bitte weitere Aufgaben l\xF6sen",
    "Er zijn meerdere juiste oplossingen vereist - geef meer oplossingen op",
    "\xC8 necessario fornire pi\xF9 soluzioni corrette. Risolvi altri captcha",
    "S\xE3o necess\xE1rias v\xE1rias solu\xE7\xF5es corretas. Solucione mais",
    "\u8907\u6570\u306E\u6B63\u89E3\u304C\u5FC5\u8981\u3067\u3059\u3002\u3082\u3063\u3068\u89E3\u3044\u3066\u304F\u3060\u3055\u3044",
    "\uC5EC\uB7EC \uBB38\uC81C\uC5D0 \uB300\uD574 \uC815\uB2F5\uC744 \uC81C\uACF5\uD558\uC154\uC57C \uD569\uB2C8\uB2E4. \uBCF4\uC548\uBB38\uC790 \uD480\uC774\uB97C \uACC4\uC18D \uC9C4\uD589\uD558\uC138\uC694",
    "\u9700\u8981\u63D0\u4F9B\u591A\u500B\u6B63\u78BA\u7B54\u6848 - \u8ACB\u56DE\u7B54\u66F4\u591A\u554F\u984C",
    "S\xE3o necess\xE1rias v\xE1rias solu\xE7\xF5es corretas, pelo que ter\xE1 de resolver mais",
    "Y\xEAu c\u1EA7u tr\u1EA3 l\u1EDDi nhi\u1EC1u h\xECnh \u1EA3nh x\xE1c th\u1EF1c ch\xEDnh x\xE1c - vui l\xF2ng tr\u1EA3 l\u1EDDi th\xEAm",
    "Wymagamy kilku prawid\u0142owych rozwi\u0105za\u0144 \u2013 wykonaj wi\u0119cej zada\u0144",
    "Birden fazla do\u011Fru \xE7\xF6z\xFCm gerekiyor. L\xFCtfen daha fazla \xE7\xF6z\xFCn",
    "\u0645\u0637\u0644\u0648\u0628 \u062D\u0644\u0648\u0644 \u0635\u062D\u064A\u062D\u0629 \u0645\u062A\u0639\u062F\u062F\u0629 - \u064A\u064F\u0631\u062C\u0649 \u062D\u0644 \u0627\u0644\u0645\u0632\u064A\u062F"
  ],
  press_play_to_listen: [
    "Press PLAY to listen",
    '\u0427\u0442\u043E\u0431\u044B \u043F\u0440\u043E\u0441\u043B\u0443\u0448\u0430\u0442\u044C, \u043D\u0430\u0436\u043C\u0438\u0442\u0435 "\u0412\u043E\u0441\u043F\u0440\u043E\u0438\u0437\u0432\u0435\u0441\u0442\u0438"',
    "\u6309\u201C\u64AD\u653E\u201D\u53EF\u542C\u8BED\u97F3\u5185\u5BB9",
    "Pulsa REPRODUCIR para escuchar el audio",
    "Appuyez sur LECTURE pour \xE9couter",
    "W\xE4hlen Sie WIEDERGABE aus, um die Wiedergabe zu starten",
    "Druk op AFSPELEN om te luisteren",
    "Premi RIPRODUCI per ascoltare",
    "Pressione REPRODUZIR para ouvir",
    "\u805E\u304F\u306B\u306F [\u518D\u751F] \u3092\u62BC\u3057\u3066\u304F\u3060\u3055\u3044",
    "\uC7AC\uC0DD\uC744 \uB20C\uB7EC\uC11C \uB4E3\uAE30",
    "\u6309\u4E0B [\u64AD\u653E] \u8046\u807D\u5167\u5BB9",
    "Prima REPRODUZIR para ouvir",
    "Nh\u1EA5n v\xE0o n\xFAt PH\xC1T \u0111\u1EC3 nghe",
    "Kliknij ODTW\xD3RZ, aby odtworzy\u0107 d\u017Awi\u0119k",
    "Dinlemek i\xE7in \xC7AL se\xE7ene\u011Fine bas\u0131n",
    "\u064A\u064F\u0631\u062C\u0649 \u0627\u0644\u0646\u0642\u0631 \u0639\u0644\u0649 \u0632\u0631 \u0627\u0644\u062A\u0634\u063A\u064A\u0644 \u0644\u0644\u0627\u0633\u062A\u0645\u0627\u0639 \u0625\u0644\u0649 \u0627\u0644\u0635\u0648\u062A"
  ],
  please_try_again: [
    "Please try again",
    "\u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435 \u043F\u043E\u043F\u044B\u0442\u043A\u0443",
    "\u8BF7\u91CD\u8BD5",
    "Int\xE9ntalo de nuevo",
    "Veuillez r\xE9essayer",
    "Versuche es bitte erneut",
    "Probeer het opnieuw",
    "Riprova",
    "Tente novamente",
    "\u3082\u3046\u4E00\u5EA6\u304A\u8A66\u3057\u304F\u3060\u3055\u3044",
    "\uB2E4\uC2DC \uC2DC\uB3C4\uD574 \uC8FC\uC138\uC694",
    "\u8ACB\u518D\u8A66\u4E00\u6B21",
    "Vui l\xF2ng th\u01B0\u0309 l\u1EA1i",
    "Vui l\xF2ng th\u1EED l\u1EA1i",
    "Spr\xF3buj ponownie",
    "L\xFCtfen tekrar deneyin",
    "\u064A\u064F\u0631\u062C\u0649 \u0625\u0639\u0627\u062F\u0629 \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0629"
  ],
  please_also_check_the_new_images: [
    "Please also check the new images",
    "\u041F\u0440\u043E\u0441\u043C\u043E\u0442\u0440\u0438\u0442\u0435 \u0442\u0430\u043A\u0436\u0435 \u043D\u043E\u0432\u044B\u0435 \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0435",
    "\u53E6\u5916\uFF0C\u60A8\u8FD8\u9700\u67E5\u770B\u65B0\u663E\u793A\u7684\u56FE\u7247",
    "Comprueba tambi\xE9n las im\xE1genes nuevas",
    "Veuillez \xE9galement v\xE9rifier les nouvelles images",
    "Sehen Sie sich auch die neuen Bilder an",
    "Controleer ook de nieuwe afbeeldingen",
    "Controlla anche le nuove immagini",
    "Verifique tamb\xE9m as novas imagens",
    "\u65B0\u3057\u3044\u753B\u50CF\u3082\u3054\u78BA\u8A8D\u304F\u3060\u3055\u3044",
    "\uC0C8 \uC774\uBBF8\uC9C0\uB3C4 \uD655\uC778\uD574 \uBCF4\uC138\uC694",
    "\u4E5F\u8ACB\u67E5\u770B\u65B0\u7684\u5716\u7247",
    "Vui l\xF2ng ki\u1EC3m tra c\u1EA3 h\xECnh \u1EA3nh m\u1EDBi",
    "Przejrzyj tak\u017Ce nowe obrazy",
    "L\xFCtfen yeni resimlere de g\xF6z at\u0131n",
    "\u064A\u064F\u0631\u062C\u0649 \u0623\u064A\u0636\u064B\u0627 \u0627\u0644\u0627\u0637\u0651\u0644\u0627\u0639 \u0639\u0644\u0649 \u0627\u0644\u0635\u0648\u0631 \u0627\u0644\u062C\u062F\u064A\u062F\u0629"
  ],
  please_select_all_matching_images: [
    "Please select all matching images",
    "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0432\u0441\u0435 \u0441\u043E\u0432\u043F\u0430\u0434\u0430\u044E\u0449\u0438\u0435 \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u044F",
    "\u8BF7\u9009\u62E9\u6240\u6709\u76F8\u7B26\u7684\u56FE\u7247",
    "Selecciona todas las im\xE1genes que coincidan",
    "Veuillez s\xE9lectionner toutes les images correspondantes",
    "W\xE4hlen Sie alle passenden Bilder aus",
    "Selecteer alle overeenkomende afbeeldingen",
    "Seleziona tutte le immagini corrispondenti",
    "Selecione todas as imagens correspondentes",
    "\u8A72\u5F53\u3059\u308B\u753B\u50CF\u3092\u3059\u3079\u3066\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044",
    "\uD574\uB2F9\uB418\uB294 \uC774\uBBF8\uC9C0\uB97C \uBAA8\uB450 \uC120\uD0DD\uD558\uC138\uC694",
    "\u8ACB\u9078\u53D6\u6240\u6709\u76F8\u7B26\u7684\u5716\u7247",
    "Vui l\xF2ng ch\u1ECDn t\u1EA5t c\u1EA3 h\xECnh \u1EA3nh ph\xF9 h\u1EE3p",
    "Wybierz wszystkie pasuj\u0105ce zdj\u0119cia",
    "L\xFCtfen t\xFCm e\u015Fle\u015Fen resimleri se\xE7in",
    "\u064A\u064F\u0631\u062C\u0649 \u0627\u062E\u062A\u064A\u0627\u0631 \u062C\u0645\u064A\u0639 \u0627\u0644\u0635\u0648\u0631 \u0627\u0644\u0645\u062A\u0637\u0627\u0628\u0642\u0629"
  ]
};
var OBJECT_TRANSLATIONS = {
  taxis: [
    "taxis",
    "\u0442\u0430\u043A\u0441\u0438",
    "\u51FA\u79DF\u8F66",
    "Taxis",
    "taxi's",
    "taxi",
    "t\xE1xis",
    "\u30BF\u30AF\u30B7\u30FC",
    "\uD0DD\uC2DC",
    "\u8A08\u7A0B\u8ECA",
    "xe taxi",
    "taks\xF3wki",
    "taks\xF3wkami",
    "Taksi",
    "\u0633\u064A\u0627\u0631\u0627\u062A \u0623\u062C\u0631\u0629",
    "\u0633\u064A\u0627\u0631\u0629 \u0623\u062C\u0631\u0629"
  ],
  bus: [
    "bus",
    "buses",
    "\u0430\u0432\u0442\u043E\u0431\u0443\u0441",
    "\u0430\u0432\u0442\u043E\u0431\u0443\u0441\u044B",
    "\u516C\u4EA4\u8F66",
    "autobuses",
    "autob\xFAs",
    "Bus",
    "Bussen",
    "bussen",
    "autobus",
    "\xF4nibus",
    "\u30D0\u30B9",
    "\uBC84\uC2A4",
    "\u516C\u8ECA",
    "autocarros",
    "autocarro",
    "xe bu\xFDt",
    "autobusami",
    "Otob\xFCs",
    "\u062D\u0627\u0641\u0644\u0627\u062A",
    "\u062D\u0627\u0641\u0644\u0629"
  ],
  motorcycles: [
    "motorcycles",
    "\u043C\u043E\u0442\u043E\u0446\u0438\u043A\u043B\u044B",
    "\u6469\u6258\u8F66",
    "motocicletas",
    "motos",
    "Motorr\xE4dern",
    "motorfietsen",
    "motoren",
    "motocicli",
    "\u30AA\u30FC\u30C8\u30D0\u30A4",
    "\uC624\uD1A0\uBC14\uC774",
    "\u6A5F\u8ECA",
    "\u6469\u6258\u8ECA",
    "motociclos",
    "motas",
    "xe g\u1EAFn m\xE1y",
    "xe m\xF4 t\xF4",
    "motocyklami",
    "motocykle",
    "Motosikletin",
    "Motosiklet",
    "\u062F\u0631\u0651\u0627\u062C\u0627\u062A \u0628\u062E\u0627\u0631\u064A\u0629",
    "\u062F\u0631\u0627\u062C\u0627\u062A \u0646\u0627\u0631\u064A\u0629"
  ],
  tractors: [
    "tractors",
    "\u0442\u0440\u0430\u043A\u0442\u043E\u0440\u0430",
    "\u62D6\u62C9\u673A",
    "tractores",
    "tracteurs",
    "Traktoren",
    "tractoren",
    "trattori",
    "tratores",
    "\u30C8\u30E9\u30AF\u30BF\u30FC",
    "\uD2B8\uB799\uD130",
    "\u62D6\u62C9\u6A5F",
    "m\xE1y k\xE9o",
    "traktorami",
    "traktory",
    "Trakt\xF6r",
    "\u062C\u0631\u0651\u0627\u0631\u0627\u062A",
    "\u062C\u0631\u0627\u0631\u0627\u062A"
  ],
  chimneys: [
    "chimneys",
    "\u0434\u044B\u043C\u043E\u0432\u044B\u0435 \u0442\u0440\u0443\u0431\u044B",
    "\u70DF\u56F1",
    "chimeneas",
    "chemin\xE9es",
    "Schornsteinen",
    "schoorstenen",
    "camini",
    "chamin\xE9s",
    "\u7159\u7A81",
    "\uAD74\uB69D",
    "\u7159\u56EA",
    "\u1ED1ng kh\xF3i",
    "kominami",
    "kominy",
    "Baca",
    "\u0645\u062F\u0627\u062E\u0650\u0646"
  ],
  crosswalks: [
    "crosswalks",
    "\u043F\u0435\u0448\u0435\u0445\u043E\u0434\u043D\u044B\u0435 \u043F\u0435\u0440\u0435\u0445\u043E\u0434\u044B",
    "\u4EBA\u884C\u6A2A\u9053",
    "\u8FC7\u8857\u4EBA\u884C\u9053",
    "pasos de peatones",
    "passages pour pi\xE9tons",
    "Fu\xDFg\xE4nger\xFCberwegen",
    "oversteekplaatsen",
    "zebrapaden",
    "strisce pedonali",
    "faixas de pedestres",
    "faixas de pedestre",
    "\u6A2A\u65AD\u6B69\u9053",
    "\uD6A1\uB2E8\uBCF4\uB3C4",
    "\u884C\u4EBA\u7A7F\u8D8A\u9053",
    "passadeiras",
    "v\u1EA1ch qua \u0111\u01B0\u1EDDng",
    "przej\u015Bciami dla pieszych",
    "przej\u015Bcia dla pieszych",
    "Yaya ge\xE7idi",
    "\u0645\u0646\u0627\u0637\u0642 \u0639\u0628\u0648\u0631 \u0645\u0634\u0627\u0629",
    "\u0645\u0645\u0631\u0651\u0627\u062A \u0644\u0644\u0645\u0634\u0627\u0629"
  ],
  traffic_lights: [
    "traffic lights",
    "\u0441\u0432\u0435\u0442\u043E\u0444\u043E\u0440\u044B",
    "\u7EA2\u7EFF\u706F",
    "sem\xE1foros",
    "feux de circulation",
    "Ampeln",
    "verkeerslichten",
    "semafori",
    "\u4FE1\u53F7\u6A5F",
    "\uC2E0\uD638\uB4F1",
    "\u7D05\u7DA0\u71C8",
    "\u0111\xE8n giao th\xF4ng",
    "sygnalizacj\u0105 \u015Bwietln\u0105",
    "sygnalizacja \u015Bwietlna",
    "Trafik lambas\u0131",
    "\u0625\u0634\u0627\u0631\u0627\u062A \u0645\u0631\u0648\u0631"
  ],
  bicycles: [
    "bicycles",
    "\u0432\u0435\u043B\u043E\u0441\u0438\u043F\u0435\u0434\u044B",
    "\u81EA\u884C\u8F66",
    "bicicletas",
    "v\xE9los",
    "Fahrr\xE4dern",
    "fietsen",
    "biciclette",
    "\u81EA\u8EE2\u8ECA",
    "\uC790\uC804\uAC70",
    "\u81EA\u884C\u8ECA",
    "\u8173\u8E0F\u8ECA",
    "xe \u0111\u1EA1p",
    "rowerami",
    "rowery",
    "Bisiklet",
    "\u062F\u0631\u0651\u0627\u062C\u0627\u062A",
    "\u062F\u0631\u0627\u062C\u0627\u062A \u0647\u0648\u0627\u0626\u064A\u0629"
  ],
  parking_meters: [
    "parking meters",
    "\u043F\u0430\u0440\u043A\u043E\u0432\u043E\u0447\u043D\u044B\u0435 \u0430\u0432\u0442\u043E\u043C\u0430\u0442\u044B",
    "\u505C\u8F66\u8BA1\u65F6\u5668",
    "parqu\xEDmetros",
    "parcm\xE8tres",
    "Parkometern",
    "parkeermeters",
    "parchimetri",
    "\u30D1\u30FC\u30AD\u30F3\u30B0 \u30E1\u30FC\u30BF\u30FC",
    "\uC8FC\uCC28 \uC694\uAE08 \uC815\uC0B0\uAE30",
    "\u505C\u8ECA\u6536\u8CBB\u8868",
    "m\xE1y t\xEDnh ti\u1EC1n \u0111\u1ED7 xe",
    "parkometrami",
    "parkometry",
    "Parkmetre",
    "\u0639\u062F\u0651\u0627\u062F\u0627\u062A \u0627\u0646\u062A\u0638\u0627\u0631 \u0633\u064A\u0627\u0631\u0627\u062A"
  ],
  cars: [
    "cars",
    "\u0430\u0432\u0442\u043E\u043C\u043E\u0431\u0438\u043B\u0438",
    "\u5C0F\u8F7F\u8F66",
    "coches",
    "voitures",
    "Pkws",
    "auto's",
    "auto",
    "carros",
    "\u81EA\u52D5\u8ECA",
    "\u8ECA\u4E21",
    "\uCC28\uB7C9",
    "\uC790\uB3D9\uCC28",
    "\uC790\uB3D9\uCC28\uB4E4",
    "\u4EA4\u901A\u5DE5\u5177",
    "\u6C7D\u8ECA",
    "\u8ECA\u8F1B",
    "ve\xEDculos",
    "autom\xF3veis",
    "xe c\u1ED9",
    "xe h\u01A1i",
    "xe",
    "pojazdami",
    "samochody osobowe",
    "samochodu",
    "pojazdy",
    "Ta\u015F\u0131t",
    "Araba",
    "Arabalar\u0131n",
    "Ta\u015F\u0131tlar\u0131n",
    "\u0645\u0631\u0643\u0628\u0627\u062A",
    "\u0633\u064A\u0627\u0631\u0627\u062A",
    "\u0627\u0644\u0633\u064A\u0627\u0631\u0627\u062A",
    "\u0627\u0644\u0645\u064E\u0631\u0643\u0628\u0627\u062A"
  ],
  bridges: [
    "bridges",
    "\u043C\u043E\u0441\u0442\u0430\u043C\u0438",
    "\u6865",
    "puentes",
    "ponts",
    "Br\xFCcken",
    "bruggen",
    "ponti",
    "pontes",
    "\u6A4B",
    "\uB2E4\uB9AC",
    "\uAD50\uAC01",
    "\u6A4B\u6881",
    "\u6A4B\u6A11",
    "c\u1EA7u",
    "mostami",
    "mosty",
    "K\xF6pr\xFC",
    "\u062C\u0633\u0648\u0631"
  ],
  boats: [
    "boats",
    "\u043B\u043E\u0434\u043A\u0438",
    "\u8239",
    "barcos",
    "bateaux",
    "Boote",
    "boten",
    "barche",
    "\u30DC\u30FC\u30C8",
    "\uBCF4\uD2B8",
    "t\xE0u thuy\u1EC1n",
    "\u0142odzie albo statki",
    "Tekne",
    "\u0642\u0648\u0627\u0631\u0628"
  ],
  palm_trees: [
    "palm trees",
    "\u043F\u0430\u043B\u044C\u043C\u044B",
    "\u68D5\u6988\u6811",
    "palmeras",
    "palmiers",
    "Palmen",
    "palmbomen",
    "palme",
    "palmeiras",
    "\u30E4\u30B7\u306E\u6728",
    "\uC57C\uC790\uC218",
    "\u68D5\u6ADA\u6A39",
    "c\xE2y c\u1ECD",
    "palmami",
    "palmy",
    "Palmiye a\u011Fac\u0131",
    "\u0623\u0634\u062C\u0627\u0631 \u0646\u062E\u064A\u0644"
  ],
  mountains_or_hills: [
    "mountains or hills",
    "mountain",
    "\u0433\u043E\u0440\u044B \u0438\u043B\u0438 \u0445\u043E\u043B\u043C\u044B",
    "monta\xF1as o colinas",
    "montagnes ou collines",
    "Berge oder H\xFCgel",
    "bergen of heuvels",
    "montagne o colline",
    "montanhas ou colinas",
    "\u5C71\u3084\u4E18",
    "\uC0B0 \uB610\uB294 \uC5B8\uB355",
    "\u9AD8\u5C71\u6216\u5C71\u4E18",
    "n\xFAi ho\u1EB7c \u0111\u1ED3i",
    "g\xF3ry i wzg\xF3rza",
    "Da\u011F veya tepe",
    "\u062C\u0628\u0627\u0644 \u0623\u0648 \u062A\u0644\u0627\u0644"
  ],
  fire_hydrant: [
    "a fire hydrant",
    "fire hydrants",
    "\u0433\u0438\u0434\u0440\u0430\u043D\u0442\u0430\u043C\u0438",
    "\u043F\u043E\u0436\u0430\u0440\u043D\u044B\u0435 \u0433\u0438\u0434\u0440\u0430\u043D\u0442\u044B",
    "\u6D88\u9632\u6813",
    "bocas de incendios",
    "una boca de incendios",
    "borne d'incendie",
    "bouches d'incendie",
    "Hydranten",
    "Feuerhydranten",
    "een brandkraan",
    "brandkranen",
    "idrante",
    "idranti",
    "um hidrante",
    "hidrantes",
    "\u6D88\u706B\u6813",
    "\uC18C\uD654\uC804",
    "bocas de inc\xEAndio",
    "uma boca de inc\xEAndio",
    "v\xF2i l\u1EA5y n\u01B0\u1EDBc ch\u1EEFa ch\xE1y",
    "tr\u1EE5 c\u1EA5p n\u01B0\u1EDBc ch\u1EEFa ch\xE1y",
    "hydrantami przeciwpo\u017Carowymi",
    "hydrant przeciwpo\u017Carowy",
    "Yang\u0131n muslu\u011Fu",
    "\u0635\u0646\u0627\u0628\u064A\u0631 \u0625\u0637\u0641\u0627\u0621 \u062D\u0631\u0627\u0626\u0642",
    "\u0645\u062D\u0628\u0633 \u0625\u0637\u0641\u0627\u0621 \u062D\u0631\u064A\u0642"
  ],
  stairs: [
    "stairs",
    "\u043B\u0435\u0441\u0442\u043D\u0438\u0446\u044B",
    "\u697C\u68AF",
    "escaleras",
    "escaliers",
    "Treppen(stufen)",
    "trappen",
    "scale",
    "escadas",
    "\u968E\u6BB5",
    "\uACC4\uB2E8",
    "\u6A13\u68AF",
    "c\u1EA7u thang",
    "schodami",
    "schody",
    "Merdiven",
    "\u062F\u064E\u0631\u064E\u062C"
  ]
};
var ORIGINAL_LANGUAGE_AUDIO = ["de", "es", "fr", "it", "nl", "pt"];
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function getTranslationsPattern(translations) {
  const escaped = translations.map(escapeRegex).join("|");
  return new RegExp(`^(${escaped}).?$`);
}
function getTranslationsPrefixPattern(translations) {
  const escaped = translations.map(escapeRegex).join("|");
  return new RegExp(`^(${escaped})([.\u3002]|$)`);
}

// src/recaptchav2/recaptcha-box.ts
var RecaptchaBox = class _RecaptchaBox {
  anchorFrame;
  bframeFrame;
  constructor(anchorFrame, bframeFrame) {
    this.anchorFrame = anchorFrame;
    this.bframeFrame = bframeFrame;
  }
  /**
   * Get the reCAPTCHA anchor and bframe frame pairs.
   */
  static getRecaptchaFramePairs(frames) {
    const anchorFrames = frames.filter(
      (frame) => /\/recaptcha\/(api2|enterprise)\/anchor/.test(frame.url())
    );
    const bframeFrames = frames.filter(
      (frame) => /\/recaptcha\/(api2|enterprise)\/bframe/.test(frame.url())
    );
    const framePairs = [];
    for (const anchorFrame of anchorFrames) {
      const frameId = anchorFrame.name().slice(2);
      for (const bframeFrame of bframeFrames) {
        if (!bframeFrame.name().includes(frameId)) {
          continue;
        }
        framePairs.push([anchorFrame, bframeFrame]);
      }
    }
    if (framePairs.length === 0) {
      throw new chunkAB4UN5EV_cjs.RecaptchaNotFoundError();
    }
    return framePairs;
  }
  /**
   * Create a reCAPTCHA box using a list of frames.
   */
  static async fromFrames(frames) {
    const framePairs = _RecaptchaBox.getRecaptchaFramePairs(frames);
    for (const [anchorFrame, bframeFrame] of framePairs) {
      const box = new _RecaptchaBox(anchorFrame, bframeFrame);
      if (!box.framesAreAttached()) {
        continue;
      }
      const checkboxVisible = await box.checkbox.isVisible().catch(() => false);
      if (checkboxVisible) {
        const checked = await box.checkbox.isChecked().catch(() => false);
        if (!checked) {
          return box;
        }
      }
      const [audioVisible, imageVisible] = await Promise.all([
        box.audioChallengeButton.isVisible().catch(() => false),
        box.imageChallengeButton.isVisible().catch(() => false)
      ]);
      if (audioVisible) {
        const enabled = await box.audioChallengeButton.isEnabled().catch(() => false);
        if (enabled) {
          return box;
        }
      }
      if (imageVisible) {
        const enabled = await box.imageChallengeButton.isEnabled().catch(() => false);
        if (enabled) {
          return box;
        }
      }
    }
    throw new chunkAB4UN5EV_cjs.RecaptchaNotFoundError("No unchecked reCAPTCHA boxes were found.");
  }
  get checkbox() {
    return this.anchorFrame.getByRole("checkbox", {
      name: getTranslationsPattern(ELEMENT_TRANSLATIONS.im_not_a_robot)
    });
  }
  get audioChallengeButton() {
    return this.bframeFrame.getByRole("button", {
      name: getTranslationsPattern(ELEMENT_TRANSLATIONS.get_an_audio_challenge)
    });
  }
  get imageChallengeButton() {
    return this.bframeFrame.getByRole("button", {
      name: getTranslationsPattern(ELEMENT_TRANSLATIONS.get_a_visual_challenge)
    });
  }
  get newChallengeButton() {
    return this.bframeFrame.getByRole("button", {
      name: getTranslationsPattern(ELEMENT_TRANSLATIONS.get_a_new_challenge)
    });
  }
  get audioDownloadButton() {
    return this.bframeFrame.getByRole("link", {
      name: getTranslationsPattern(ELEMENT_TRANSLATIONS.alternatively_download_audio_as_mp3)
    });
  }
  get audioChallengeTextbox() {
    return this.bframeFrame.getByRole("textbox", {
      name: getTranslationsPattern(ELEMENT_TRANSLATIONS.enter_what_you_hear)
    });
  }
  get skipButton() {
    return this.bframeFrame.getByRole("button", {
      name: getTranslationsPattern(ELEMENT_TRANSLATIONS.skip)
    });
  }
  get nextButton() {
    return this.bframeFrame.getByRole("button", {
      name: getTranslationsPattern(ELEMENT_TRANSLATIONS.next)
    });
  }
  get verifyButton() {
    return this.bframeFrame.getByRole("button", {
      name: getTranslationsPattern(ELEMENT_TRANSLATIONS.verify)
    });
  }
  get tileSelector() {
    return this.bframeFrame.locator(".rc-imageselect-tile");
  }
  get imageChallenge() {
    return this.bframeFrame.locator(".rc-imageselect-challenge");
  }
  framesAreAttached() {
    return !this.framesAreDetached();
  }
  framesAreDetached() {
    return this.anchorFrame.isDetached() || this.bframeFrame.isDetached();
  }
  static async frameHasConnectionError(frame) {
    if (frame.isDetached()) return false;
    return frame.getByText(
      getTranslationsPrefixPattern(ELEMENT_TRANSLATIONS.could_not_connect_to_recaptcha_service)
    ).first().isVisible().catch(() => false);
  }
  async rateLimitIsVisible() {
    if (this.framesAreDetached()) return false;
    return this.bframeFrame.getByText(getTranslationsPattern(ELEMENT_TRANSLATIONS.try_again_later)).first().isVisible().catch(() => false);
  }
  async connectionErrorIsVisible() {
    if (this.framesAreDetached()) return false;
    return _RecaptchaBox.frameHasConnectionError(this.bframeFrame);
  }
  async solveFailureIsVisible() {
    if (this.framesAreDetached()) return false;
    return this.bframeFrame.getByText(getTranslationsPattern(ELEMENT_TRANSLATIONS.multiple_correct_solutions_required)).first().isVisible().catch(() => false);
  }
  async imageChallengeIsVisible() {
    if (this.framesAreDetached()) return false;
    const button = this.skipButton.or(this.nextButton).or(this.verifyButton).first();
    const visible = await button.isVisible().catch(() => false);
    if (!visible) return false;
    return button.isEnabled().catch(() => false);
  }
  async audioChallengeIsVisible() {
    if (this.framesAreDetached()) return false;
    const textVisible = await this.bframeFrame.getByText(getTranslationsPattern(ELEMENT_TRANSLATIONS.press_play_to_listen)).first().isVisible().catch(() => false);
    if (!textVisible) return false;
    const btnVisible = await this.newChallengeButton.isVisible().catch(() => false);
    if (!btnVisible) return false;
    return this.newChallengeButton.isEnabled().catch(() => false);
  }
  async anyChallengeIsVisible() {
    const [imageVisible, audioVisible] = await Promise.all([
      this.imageChallengeIsVisible(),
      this.audioChallengeIsVisible()
    ]);
    return imageVisible || audioVisible;
  }
  async tryAgainIsVisible() {
    if (this.framesAreDetached()) return false;
    return this.bframeFrame.getByText(getTranslationsPattern(ELEMENT_TRANSLATIONS.please_try_again)).first().isVisible().catch(() => false);
  }
  async checkNewImagesIsVisible() {
    if (this.framesAreDetached()) return false;
    return this.bframeFrame.getByText(getTranslationsPattern(ELEMENT_TRANSLATIONS.please_also_check_the_new_images)).first().isVisible().catch(() => false);
  }
  async selectAllMatchingIsVisible() {
    if (this.framesAreDetached()) return false;
    return this.bframeFrame.getByText(getTranslationsPattern(ELEMENT_TRANSLATIONS.please_select_all_matching_images)).first().isVisible().catch(() => false);
  }
  async challengeIsSolved() {
    if (this.framesAreDetached()) return false;
    const visible = await this.checkbox.isVisible().catch(() => false);
    if (!visible) return false;
    return this.checkbox.isChecked().catch(() => false);
  }
};
var DEFAULT_GOOGLE_KEY = "AIzaSyBOti4mM-6x9WDnZIjIeyEU21OpBXqWBgw";
async function convertMp3ToFlac(mp3Buffer, ffmpegPath = "ffmpeg", signal) {
  return new Promise((resolve, reject) => {
    const proc = child_process.spawn(ffmpegPath, [
      "-y",
      "-i",
      "pipe:0",
      "-ar",
      "16000",
      "-ac",
      "1",
      "-f",
      "flac",
      "pipe:1"
    ], { signal });
    const chunks = [];
    const errors = [];
    proc.stdout.on("data", (data) => {
      chunks.push(data);
    });
    proc.stderr.on("data", (data) => {
      errors.push(data);
    });
    proc.on("close", (code) => {
      if (code === 0) {
        resolve(Buffer.concat(chunks));
      } else {
        const errMsg = Buffer.concat(errors).toString("utf-8");
        reject(new Error(`FFmpeg exited with code ${code}: ${errMsg}`));
      }
    });
    proc.on("error", reject);
    proc.stdin.on("error", reject);
    proc.stdin.end(mp3Buffer);
  });
}
async function transcribeWithGoogle(flacBuffer, language = "en-US", apiKey = DEFAULT_GOOGLE_KEY, signal) {
  const url = `https://www.google.com/speech-api/v2/recognize?client=chromium&lang=${encodeURIComponent(
    language
  )}&key=${encodeURIComponent(apiKey)}&pFilter=0`;
  const res = await fetch(url, {
    method: "POST",
    signal,
    headers: {
      "Content-Type": "audio/x-flac; rate=16000",
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
    },
    body: new Uint8Array(flacBuffer)
  });
  if (!res.ok) {
    throw new chunkAB4UN5EV_cjs.RecaptchaSolveError(`Google Speech API returned HTTP ${res.status}.`);
  }
  const invalidResponse = "Google Speech API returned an invalid response.";
  const responseText = (await res.text()).trim();
  for (const line of responseText.split(/\n\s*/)) {
    let data;
    try {
      data = JSON.parse(line);
    } catch (cause) {
      throw new chunkAB4UN5EV_cjs.RecaptchaSolveError(invalidResponse, { cause });
    }
    if (!Array.isArray(data?.result)) throw new chunkAB4UN5EV_cjs.RecaptchaSolveError(invalidResponse);
    if (data.result.length === 0) continue;
    const alternatives = data.result[0]?.alternative;
    if (!Array.isArray(alternatives)) throw new chunkAB4UN5EV_cjs.RecaptchaSolveError(invalidResponse);
    if (alternatives.length === 0) continue;
    const transcript = alternatives[0]?.transcript;
    if (typeof transcript !== "string") throw new chunkAB4UN5EV_cjs.RecaptchaSolveError(invalidResponse);
    if (transcript) return transcript;
  }
  return null;
}

// src/recaptchav2/solver.ts
var OBJECT_ID_MAP = {
  "/m/0pg52": OBJECT_TRANSLATIONS.taxis,
  "/m/01bjv": OBJECT_TRANSLATIONS.bus,
  "/m/04_sv": OBJECT_TRANSLATIONS.motorcycles,
  "/m/013xlm": OBJECT_TRANSLATIONS.tractors,
  "/m/01jk_4": OBJECT_TRANSLATIONS.chimneys,
  "/m/014xcs": OBJECT_TRANSLATIONS.crosswalks,
  "/m/015qff": OBJECT_TRANSLATIONS.traffic_lights,
  "/m/0199g": OBJECT_TRANSLATIONS.bicycles,
  "/m/015qbp": OBJECT_TRANSLATIONS.parking_meters,
  "/m/0k4j": OBJECT_TRANSLATIONS.cars,
  "/m/015kr": OBJECT_TRANSLATIONS.bridges,
  "/m/019jd": OBJECT_TRANSLATIONS.boats,
  "/m/0cdl1": OBJECT_TRANSLATIONS.palm_trees,
  "/m/09d_r": OBJECT_TRANSLATIONS.mountains_or_hills,
  "/m/01pns0": OBJECT_TRANSLATIONS.fire_hydrant,
  "/m/01lynh": OBJECT_TRANSLATIONS.stairs
};
var RecaptchaV2Solver = class {
  page;
  attempts;
  capsolverApiKey;
  ffmpegPath;
  customTranscriber;
  closed = false;
  cancel;
  constructor(page, options = {}) {
    this.page = page;
    this.attempts = options.attempts ?? 5;
    this.capsolverApiKey = options.capsolverApiKey ?? process.env.CAPSOLVER_API_KEY;
    this.ffmpegPath = options.ffmpegPath ?? "ffmpeg";
    this.customTranscriber = options.transcribeAudio;
  }
  close() {
    this.closed = true;
    this.cancel?.();
  }
  async [Symbol.asyncDispose]() {
    this.close();
  }
  async getTaskObject(recaptchaBox) {
    const descTexts = await recaptchaBox.bframeFrame.locator(
      ".rc-imageselect-desc-wrapper strong, .rc-imageselect-desc strong, .rc-imageselect-desc-no-canonical strong"
    ).allInnerTexts();
    let objectName = descTexts[0]?.trim();
    if (!objectName) {
      const taskTexts = await recaptchaBox.bframeFrame.locator("div").allInnerTexts();
      if (taskTexts.length === 0) return null;
      const lines = taskTexts[0].split("\n");
      if (lines.length < 2) return null;
      objectName = lines[1].trim();
    }
    for (const [id, translations] of Object.entries(OBJECT_ID_MAP)) {
      if (translations.includes(objectName)) {
        return id;
      }
    }
    return null;
  }
  async download(source, kind, ctx) {
    let owned;
    try {
      let response;
      if (typeof source === "string") {
        owned = await this.page.request.get(source, ctx.actionOptions());
        response = owned;
      } else {
        response = source;
      }
      if (!response.ok()) {
        throw new chunkAB4UN5EV_cjs.RecaptchaSolveError(`${kind} download returned HTTP ${response.status()}.`);
      }
      return await response.body();
    } catch (cause) {
      if (cause instanceof chunkAB4UN5EV_cjs.RecaptchaError) throw cause;
      throw new chunkAB4UN5EV_cjs.RecaptchaSolveError(`${kind} download failed.`, { cause });
    } finally {
      await owned?.dispose();
    }
  }
  async getCapsolverResponse(recaptchaBox, image, ctx) {
    const imageBuffer = await this.download(image, "Image", ctx);
    ctx.signal.throwIfAborted();
    const taskObject = await this.getTaskObject(recaptchaBox);
    if (taskObject === null) {
      return null;
    }
    const payload = {
      clientKey: this.capsolverApiKey,
      task: {
        type: "ReCaptchaV2Classification",
        image: imageBuffer.toString("base64"),
        question: taskObject
      }
    };
    let response;
    try {
      response = await this.page.request.post("https://api.capsolver.com/createTask", {
        data: payload,
        ...ctx.actionOptions()
      });
      if (!response.ok()) {
        throw new chunkAB4UN5EV_cjs.CapSolverError(`CapSolver returned HTTP ${response.status()}.`);
      }
      const data = await response.json();
      if (data?.errorId !== 0) {
        throw new chunkAB4UN5EV_cjs.CapSolverError(data?.errorDescription);
      }
      const { objects, hasObject } = data.solution ?? {};
      if (objects === void 0 && hasObject === void 0 || objects !== void 0 && (!Array.isArray(objects) || !objects.every((index) => Number.isInteger(index) && index >= 0)) || hasObject !== void 0 && typeof hasObject !== "boolean") {
        throw new chunkAB4UN5EV_cjs.CapSolverError("CapSolver returned an invalid solution.");
      }
      return { objects, hasObject };
    } catch (cause) {
      if (cause instanceof chunkAB4UN5EV_cjs.RecaptchaError) throw cause;
      throw new chunkAB4UN5EV_cjs.CapSolverError("CapSolver request failed.", { cause });
    } finally {
      await response?.dispose();
    }
  }
  async solveTiles(recaptchaBox, indexes, ctx) {
    const changingTiles = /* @__PURE__ */ new Map();
    const styleScript = `(element) => {
      element.style = "";
      element.className = "rc-imageselect-tile";
    }`;
    for (const index of indexes) {
      const tile = recaptchaBox.tileSelector.nth(index);
      await tile.click(ctx.actionOptions());
      const className = await tile.getAttribute("class", ctx.actionOptions());
      if (!className || !className.includes("rc-imageselect-dynamic-selected")) {
        continue;
      }
      const src = await tile.locator("img").getAttribute("src", ctx.actionOptions());
      if (src) {
        changingTiles.set(index, src);
        await tile.evaluate(styleScript);
      }
    }
    const startedAt = Date.now();
    while (changingTiles.size > 0 && Date.now() - startedAt < 6e4) {
      for (const [index, oldUrl] of Array.from(changingTiles.entries())) {
        const tile = recaptchaBox.tileSelector.nth(index);
        const imageUrl = await tile.locator("img").getAttribute("src", ctx.actionOptions());
        if (oldUrl === imageUrl || !imageUrl) {
          continue;
        }
        changingTiles.set(index, imageUrl);
        const solution = await this.getCapsolverResponse(recaptchaBox, imageUrl, ctx);
        if (!solution?.hasObject) {
          changingTiles.delete(index);
          continue;
        }
        await tile.click(ctx.actionOptions());
        await tile.evaluate(styleScript);
      }
      await ctx.pause();
    }
  }
  async transcribeAudio(audioUrl, language, ctx) {
    const mp3Buffer = await this.download(audioUrl, "Audio", ctx);
    ctx.signal.throwIfAborted();
    try {
      if (this.customTranscriber) {
        return await this.customTranscriber(mp3Buffer, language);
      }
      const flacBuffer = await convertMp3ToFlac(mp3Buffer, this.ffmpegPath, ctx.signal);
      return await transcribeWithGoogle(flacBuffer, language, void 0, ctx.signal);
    } catch (cause) {
      if (cause instanceof chunkAB4UN5EV_cjs.RecaptchaError) throw cause;
      throw new chunkAB4UN5EV_cjs.RecaptchaSolveError("Audio transcription failed.", { cause });
    }
  }
  async waitForChallengeOrSolved(recaptchaBox, ctx, canRetryClick, checkboxVisible = true) {
    let lastClickAt = Date.now();
    let retried = false;
    while (recaptchaBox.framesAreAttached()) {
      if (await recaptchaBox.rateLimitIsVisible()) {
        throw new chunkAB4UN5EV_cjs.RecaptchaRateLimitError();
      }
      if (await recaptchaBox.connectionErrorIsVisible()) {
        throw new chunkAB4UN5EV_cjs.RecaptchaConnectionError();
      }
      if (await recaptchaBox.anyChallengeIsVisible()) {
        return;
      }
      if (!checkboxVisible && !canRetryClick) {
        throw new chunkAB4UN5EV_cjs.RecaptchaNotFoundError("Neither the checkbox nor a challenge is visible.");
      }
      if (await recaptchaBox.challengeIsSolved()) {
        return;
      }
      if (canRetryClick && !retried && !ctx.reloadSeen && Date.now() - lastClickAt >= 5e3 && await recaptchaBox.checkbox.isVisible().catch(() => false) && !await recaptchaBox.checkbox.isChecked().catch(() => false)) {
        retried = true;
        lastClickAt = Date.now();
        await recaptchaBox.checkbox.click(ctx.actionOptions());
        continue;
      }
      await ctx.pause();
    }
  }
  async clickCheckbox(recaptchaBox, ctx) {
    ctx.reloadSeen = false;
    await recaptchaBox.checkbox.click(ctx.actionOptions());
    await this.waitForChallengeOrSolved(recaptchaBox, ctx, true, true);
  }
  async getAudioUrl(recaptchaBox, ctx) {
    const startedAt = Date.now();
    while (recaptchaBox.framesAreAttached()) {
      if (await recaptchaBox.rateLimitIsVisible()) {
        throw new chunkAB4UN5EV_cjs.RecaptchaRateLimitError();
      }
      if (await recaptchaBox.connectionErrorIsVisible()) {
        throw new chunkAB4UN5EV_cjs.RecaptchaConnectionError();
      }
      if (await recaptchaBox.audioChallengeIsVisible()) {
        const href = await recaptchaBox.audioDownloadButton.getAttribute("href", ctx.actionOptions());
        if (href) {
          return href;
        }
      }
      if (Date.now() - startedAt >= 3e4) {
        throw new chunkAB4UN5EV_cjs.RecaptchaTimeoutError("Timed out waiting for the audio challenge.");
      }
      await ctx.pause();
    }
    return null;
  }
  async submitAudioText(recaptchaBox, text, ctx) {
    const textbox = recaptchaBox.audioChallengeTextbox;
    await textbox.fill("", ctx.actionOptions());
    await textbox.type(text, ctx.actionOptions());
    const [userverifyResp] = await Promise.all([
      this.page.waitForResponse(/\/recaptcha\/(api2|enterprise)\/userverify/, ctx.actionOptions()),
      textbox.press("Enter", ctx.actionOptions())
    ]);
    const failure = await userverifyResp.finished();
    if (failure) throw new chunkAB4UN5EV_cjs.RecaptchaSolveError("Verification response failed.", { cause: failure });
    while (recaptchaBox.framesAreAttached()) {
      if (await recaptchaBox.rateLimitIsVisible()) {
        throw new chunkAB4UN5EV_cjs.RecaptchaRateLimitError();
      }
      if (await recaptchaBox.connectionErrorIsVisible()) {
        throw new chunkAB4UN5EV_cjs.RecaptchaConnectionError();
      }
      if (!await recaptchaBox.audioChallengeIsVisible() || await recaptchaBox.solveFailureIsVisible() || await recaptchaBox.challengeIsSolved()) {
        return;
      }
      await ctx.pause();
    }
  }
  async submitTileAnswers(recaptchaBox, ctx) {
    await recaptchaBox.verifyButton.click(ctx.actionOptions());
    while (recaptchaBox.framesAreAttached()) {
      if (await recaptchaBox.rateLimitIsVisible()) {
        throw new chunkAB4UN5EV_cjs.RecaptchaRateLimitError();
      }
      if (await recaptchaBox.connectionErrorIsVisible()) {
        throw new chunkAB4UN5EV_cjs.RecaptchaConnectionError();
      }
      if (await recaptchaBox.challengeIsSolved() || await recaptchaBox.tryAgainIsVisible()) {
        return;
      }
      if (await recaptchaBox.checkNewImagesIsVisible() || await recaptchaBox.selectAllMatchingIsVisible()) {
        await Promise.all([
          this.page.waitForResponse(/\/recaptcha\/(api2|enterprise)\/payload/, ctx.actionOptions()),
          recaptchaBox.newChallengeButton.click(ctx.actionOptions())
        ]);
        return;
      }
      await ctx.pause();
    }
  }
  async solveImageChallenge(recaptchaBox, ctx) {
    while (recaptchaBox.framesAreAttached()) {
      const image = ctx.payloadResponse ?? await recaptchaBox.imageChallenge.locator("img").first().getAttribute("src", ctx.actionOptions());
      if (!image) {
        if (await recaptchaBox.rateLimitIsVisible()) {
          throw new chunkAB4UN5EV_cjs.RecaptchaRateLimitError();
        }
        if (await recaptchaBox.connectionErrorIsVisible()) {
          throw new chunkAB4UN5EV_cjs.RecaptchaConnectionError();
        }
        await ctx.pause();
        continue;
      }
      const solution = await this.getCapsolverResponse(recaptchaBox, image, ctx);
      if (!solution?.objects?.length) {
        ctx.payloadResponse = null;
        await Promise.all([
          this.page.waitForResponse(/\/recaptcha\/(api2|enterprise)\/reload/, ctx.actionOptions()),
          recaptchaBox.newChallengeButton.click(ctx.actionOptions())
        ]);
        const payloadStartedAt = Date.now();
        while (ctx.payloadResponse === null) {
          if (recaptchaBox.framesAreDetached()) {
            return;
          }
          if (await recaptchaBox.rateLimitIsVisible()) {
            throw new chunkAB4UN5EV_cjs.RecaptchaRateLimitError();
          }
          if (await recaptchaBox.connectionErrorIsVisible()) {
            throw new chunkAB4UN5EV_cjs.RecaptchaConnectionError();
          }
          if (Date.now() - payloadStartedAt >= 3e4) {
            throw new chunkAB4UN5EV_cjs.RecaptchaTimeoutError("Timed out waiting for the image challenge payload.");
          }
          await ctx.pause();
        }
        continue;
      }
      await this.solveTiles(recaptchaBox, solution.objects, ctx);
      ctx.payloadResponse = null;
      const button = recaptchaBox.skipButton.or(recaptchaBox.nextButton);
      if (await button.isHidden()) {
        return this.submitTileAnswers(recaptchaBox, ctx);
      }
      await Promise.all([
        this.page.waitForResponse(/\/recaptcha\/(api2|enterprise)\/payload/, ctx.actionOptions()),
        button.click(ctx.actionOptions())
      ]);
    }
  }
  async solveAudioChallenge(recaptchaBox, ctx) {
    const parsedUrl = new URL(recaptchaBox.anchorFrame.url());
    let language = parsedUrl.searchParams.get("hl") || "en-US";
    if (!ORIGINAL_LANGUAGE_AUDIO.includes(language)) {
      language = "en-US";
    }
    while (recaptchaBox.framesAreAttached()) {
      const url = await this.getAudioUrl(recaptchaBox, ctx);
      if (url === null) return;
      const text = await this.transcribeAudio(url, language, ctx);
      if (text !== null) {
        return this.submitAudioText(recaptchaBox, text, ctx);
      }
      await Promise.all([
        this.page.waitForResponse(/\/recaptcha\/(api2|enterprise)\/reload/, ctx.actionOptions()),
        recaptchaBox.newChallengeButton.click(ctx.actionOptions())
      ]);
      const reloadStartedAt = Date.now();
      while (recaptchaBox.framesAreAttached()) {
        const nextUrl = await this.getAudioUrl(recaptchaBox, ctx);
        if (nextUrl === null) return;
        if (nextUrl !== url) break;
        if (Date.now() - reloadStartedAt >= 3e4) {
          throw new chunkAB4UN5EV_cjs.RecaptchaTimeoutError("Timed out waiting for a new audio challenge.");
        }
        await ctx.pause();
      }
    }
  }
  async recaptchaIsVisible() {
    try {
      await RecaptchaBox.fromFrames(this.page.frames());
      return true;
    } catch (err) {
      if (err instanceof chunkAB4UN5EV_cjs.RecaptchaNotFoundError) {
        return false;
      }
      throw err;
    }
  }
  async solveRecaptcha(options = {}) {
    if (this.closed || this.page.isClosed()) {
      throw new chunkAB4UN5EV_cjs.RecaptchaSolveError("The page or solver has been closed.");
    }
    const waitTimeout = options.waitTimeout ?? 30;
    const attempts = options.attempts ?? this.attempts;
    if (options.imageChallenge && !this.capsolverApiKey) {
      throw new chunkAB4UN5EV_cjs.CapSolverError(
        "You must provide a CapSolver API key to solve image challenges."
      );
    }
    if (!Number.isInteger(attempts) || attempts < 1) throw new chunkAB4UN5EV_cjs.RecaptchaSolveError();
    if (options.wait && (!Number.isFinite(waitTimeout) || waitTimeout < 0)) {
      throw new chunkAB4UN5EV_cjs.RecaptchaTimeoutError();
    }
    const controller = new AbortController();
    const { signal } = controller;
    const result = new Promise((resolve, reject) => {
      let interactionComplete = false;
      let token;
      const ctx = {
        signal,
        payloadResponse: null,
        reloadSeen: false,
        startTimer(ms, message) {
          clearTimeout(ctx.timer);
          ctx.timer = setTimeout(() => reject(new chunkAB4UN5EV_cjs.RecaptchaTimeoutError(message)), ms);
        },
        actionOptions() {
          signal.throwIfAborted();
          return { signal };
        },
        pause: (ms = 250) => promises.setTimeout(ms, void 0, { signal })
      };
      const onRequest = (request) => {
        if (/\/recaptcha\/(api2|enterprise)\/reload/.test(request.url())) {
          ctx.reloadSeen = true;
        }
      };
      const onResponse = async (response) => {
        const url = response.url();
        if (/\/recaptcha\/(api2|enterprise)\/payload/.test(url)) {
          ctx.payloadResponse ??= response;
          return;
        }
        if (!/\/recaptcha\/(api2|enterprise)\/userverify/.test(url)) return;
        if (!response.ok()) {
          reject(new chunkAB4UN5EV_cjs.RecaptchaSolveError(`Verification returned HTTP ${response.status()}.`));
          return;
        }
        try {
          const text = await response.text();
          token = /"uvresp","(.*?)"/.exec(text)?.[1] || void 0;
          if (interactionComplete && token) resolve(token);
        } catch (cause) {
          reject(new chunkAB4UN5EV_cjs.RecaptchaSolveError("Verification response failed.", { cause }));
        }
      };
      const onClose = () => reject(new chunkAB4UN5EV_cjs.RecaptchaSolveError("The page or solver has been closed."));
      if (options.wait && waitTimeout > 0) {
        const timeoutMs = waitTimeout <= 1e3 ? waitTimeout * 1e3 : waitTimeout;
        ctx.startTimer(timeoutMs);
      }
      this.cancel = onClose;
      this.page.on("request", onRequest);
      this.page.on("response", onResponse);
      this.page.on("close", onClose);
      signal.addEventListener("abort", () => {
        clearTimeout(ctx.timer);
        this.page.off("request", onRequest);
        this.page.off("response", onResponse);
        this.page.off("close", onClose);
        this.cancel = void 0;
      }, { once: true });
      this.solve(options.imageChallenge ?? false, attempts, ctx).then(async () => {
        if (signal.aborted) return;
        interactionComplete = true;
        if (token) {
          resolve(token);
          return;
        }
        ctx.startTimer(3e4, "Timed out waiting for the verification result.");
        if (typeof this.page.locator !== "function") return;
        const deadline = Date.now() + 3e3;
        while (!signal.aborted && !token && Date.now() < deadline) {
          const value = await this.page.locator('textarea[name="g-recaptcha-response"]').first().inputValue({ timeout: 500 }).catch(() => "");
          if (value) {
            resolve(value);
            return;
          }
          await ctx.pause().catch(() => {
          });
        }
      }, reject);
    });
    try {
      return await result;
    } catch (cause) {
      const error = cause instanceof chunkAB4UN5EV_cjs.RecaptchaError ? cause.cause : cause;
      if (error instanceof Error && error.name === "TimeoutError") {
        throw new chunkAB4UN5EV_cjs.RecaptchaTimeoutError(void 0, { cause: error });
      }
      throw cause;
    } finally {
      controller.abort();
    }
  }
  async solve(imageChallenge, attempts, ctx) {
    let recaptchaBox;
    let clickedAnchor;
    let clickedCheckbox;
    while (true) {
      const frames = this.page.frames();
      const candidateFrames = clickedAnchor ? frames.filter(
        (frame) => frame === clickedAnchor || !/\/recaptcha\/(api2|enterprise)\/anchor/.test(frame.url())
      ) : frames;
      try {
        recaptchaBox = await RecaptchaBox.fromFrames(candidateFrames);
        break;
      } catch (err) {
        if (!(err instanceof chunkAB4UN5EV_cjs.RecaptchaNotFoundError)) throw err;
        for (const frame of candidateFrames) {
          if (/\/recaptcha\/(api2|enterprise)\/(anchor|bframe|fallback)/.test(frame.url()) && await RecaptchaBox.frameHasConnectionError(frame)) {
            throw new chunkAB4UN5EV_cjs.RecaptchaConnectionError();
          }
        }
        if (!clickedAnchor) {
          for (const frame of frames) {
            if (!/\/recaptcha\/(api2|enterprise)\/anchor/.test(frame.url()) || frame.isDetached()) {
              continue;
            }
            const checkbox = frame.getByRole("checkbox", {
              name: getTranslationsPattern(ELEMENT_TRANSLATIONS.im_not_a_robot)
            });
            if (await checkbox.isVisible().catch(() => false) && !await checkbox.isChecked().catch(() => false)) {
              ctx.reloadSeen = false;
              ctx.startTimer(3e4, "Timed out waiting for the checkbox or challenge.");
              await checkbox.click(ctx.actionOptions());
              clickedAnchor = frame;
              clickedCheckbox = checkbox;
              break;
            }
          }
        }
        if (clickedAnchor && (clickedAnchor.isDetached() || await clickedCheckbox.isChecked().catch(() => false))) {
          return;
        }
        if (!ctx.timer) throw err;
        await ctx.pause();
      }
    }
    ctx.signal.throwIfAborted();
    if (!clickedAnchor) {
      ctx.startTimer(3e4, "Timed out waiting for the checkbox or challenge.");
    }
    if (await recaptchaBox.rateLimitIsVisible()) {
      throw new chunkAB4UN5EV_cjs.RecaptchaRateLimitError();
    }
    if (await recaptchaBox.connectionErrorIsVisible()) {
      throw new chunkAB4UN5EV_cjs.RecaptchaConnectionError();
    }
    const checkboxVisible = await recaptchaBox.checkbox.isVisible();
    if (!clickedAnchor && checkboxVisible) {
      const clickTimestamp = Date.now();
      await this.clickCheckbox(recaptchaBox, ctx);
      if (recaptchaBox.framesAreDetached() || !await recaptchaBox.anyChallengeIsVisible() || await recaptchaBox.challengeIsSolved()) {
        return;
      }
      const elapsed = Date.now() - clickTimestamp;
      const timeToWait = Math.max(1e3 - elapsed, 0);
      if (timeToWait > 0) {
        await ctx.pause(timeToWait);
      }
    }
    await this.waitForChallengeOrSolved(recaptchaBox, ctx, Boolean(clickedAnchor), checkboxVisible);
    clearTimeout(ctx.timer);
    if (imageChallenge && await recaptchaBox.imageChallengeButton.isVisible()) {
      await recaptchaBox.imageChallengeButton.click(ctx.actionOptions());
    } else if (!imageChallenge && await recaptchaBox.audioChallengeButton.isVisible()) {
      await recaptchaBox.audioChallengeButton.click(ctx.actionOptions());
    }
    for (let remaining = attempts; remaining > 0; remaining--) {
      if (imageChallenge) {
        await this.solveImageChallenge(recaptchaBox, ctx);
      } else {
        await this.solveAudioChallenge(recaptchaBox, ctx);
      }
      if (recaptchaBox.framesAreDetached() || !await recaptchaBox.anyChallengeIsVisible() || await recaptchaBox.challengeIsSolved()) {
        return;
      }
    }
    throw new chunkAB4UN5EV_cjs.RecaptchaSolveError();
  }
};
Object.defineProperty(module.exports, 'default', { value: module.exports });

exports.ELEMENT_TRANSLATIONS = ELEMENT_TRANSLATIONS;
exports.OBJECT_TRANSLATIONS = OBJECT_TRANSLATIONS;
exports.ORIGINAL_LANGUAGE_AUDIO = ORIGINAL_LANGUAGE_AUDIO;
exports.RecaptchaBox = RecaptchaBox;
exports.RecaptchaV2Solver = RecaptchaV2Solver;
exports.convertMp3ToFlac = convertMp3ToFlac;
exports.getTranslationsPattern = getTranslationsPattern;
exports.getTranslationsPrefixPattern = getTranslationsPrefixPattern;
exports.recaptchav2_exports = recaptchav2_exports;
exports.transcribeWithGoogle = transcribeWithGoogle;
