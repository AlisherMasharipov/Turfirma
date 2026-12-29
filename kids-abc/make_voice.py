"""Build audio-ru.js / audio-tj.js: one MP3 clip per phrase the game says.

Russian: Piper (ru_RU-irina-medium) with every stressed vowel marked by hand
(combining acute, U+0301), so espeak never guesses the stress.
Tajik: Meta MMS-TTS (facebook/mms-tts-tgk), trained on Tajik speech.
"""
import base64, json, re, subprocess, sys, tempfile, os
import numpy as np, soundfile as sf

A = "́"
STRESS = {w.replace("'", ""): w.replace("'", A) for w in """
анана'с апельси'н арбу'з ба'бушка бана'н бежи'т виногра'д ви'шня во'семь гото'вит гру'ша
дава'й де'вочка де'вять де'сять ено'т е'дет жира'ф за'йка здо'рово игра'ет игра'ть индю'к
йо'гурт ки'ви клубни'ка ко'шка кра'ткое купа'ется ла'ет лети'т лимо'н лягу'шка малы'ш
ма'льчик ма'ма ма'нго молоде'ц мя'гкий накле'йка носо'к о'блако объя'тие оди'н отдохну'ть
отли'чно па'па пе'рсик пла'вает пла'чет пора' пра'вильно приве'т пры'гает пти'чка рису'ет
ры'бка скажи' соба'ка танцу'ет у'мница ура' у'тка флами'нго цвето'к часы' четы'ре чита'ет
ша'рик щено'к эскимо' э'то ю'бка я'блоко ды'ня гру'ша
авока'до авто'бус аку'ла апчхи' ба'бочка баклажа'н бараба'н бегемо'т бе'лка бе'лый блины' бо'жья бро'кколи бутербро'д ва'нна велосипе'д ве'ник верблю'д вода' возду'шный волна' гита'ра гла'зки го'лубь гора' гори'лла грузови'к дельфи'н де'рево за'йчик звезда' зе'бра змея' зо'нтик зу'бик
ка'ктус капу'ста каранда'ш карто'шка ка'ша кенгуру' ке'пка кни'га коа'ла ко'зочка коко'с конфе'та кора'бль корзи'нка кори'чневый коро'ва коро'вка коро'на кра'ски кра'сный крова'ть крокоди'л кроссо'вки ку'бик кукуру'за ку'рочка ку'ртка ла'мпочка ле'бедь ледене'ц лиса' ли'стик ло'дка ло'жка лоша'дка луна' макаро'ны ма'шет маши'на маши'нка медве'дь ми'шка мо'лния молоко' морко'вка моро'женое мотоци'кл мураве'й мы'ло мы'шка мя'у
но'жка но'жницы но'сик носки' носоро'г обезья'нка обнима'ет ове'чка ого'нь огуре'ц окно' оле'нь ора'нжевый оре'шки осьмино'г очки' павли'н па'нда пау'к пельме'ни пе'рец перча'тки петушо'к пече'нье пиани'но пингви'н пи'цца пла'тье пода'рок подсо'лнух по'езд пожа'рная поли'ция помидо'р по'мощь попко'рн попуга'й пчела' ра'дуга раке'та ро'бот ро'за ро'тик ру'чка рюкза'к самока'т сапоги' све'тит свеча' сви'нка си'ла си'ний ска'чет ско'рая снегови'к сова' со'лнце такси' таре'лка телеви'зор телефо'н тра'ктор трамва'й труба' тюльпа'н уи' ули'тка у'шко фиоле'товый футбо'лка хло'пает ча'йник ча'шка черепа'ха черни'ка чесно'к чири'к шашлы'к шокола'д шо'рты штаны' язы'к яйцо'
""".split()}

def stress_ru(text):
    def fix(m):
        w = m.group(0); low = w.lower()
        if low not in STRESS: return w
        out = STRESS[low]
        return out[0].upper() + out[1:] if w[0].isupper() else out
    return re.sub(r"[А-Яа-яЁё]+", fix, text)

def to_mp3(audio, sr):
    with tempfile.TemporaryDirectory() as d:
        wav, mp3 = os.path.join(d, "a.wav"), os.path.join(d, "a.mp3")
        sf.write(wav, audio, sr)
        flt = ("silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.12,"
               "areverse,silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.12,areverse,"
               "apad=pad_dur=0.06,loudnorm=I=-16:TP=-1.5")
        def enc(f):
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", wav, "-af", f,
                            "-ac", "1", "-ar", "24000", "-c:a", "libmp3lame", "-b:a", "48k", mp3], check=True)
        try:
            enc(flt)
        except subprocess.CalledProcessError:  # very short clips: loudnorm cannot measure them
            enc("adelay=60,apad=pad_dur=0.15,volume=1.6")
        return base64.b64encode(open(mp3, "rb").read()).decode()

def build_ru(phrases):
    from piper import PiperVoice, SynthesisConfig
    v = PiperVoice.load("voices/ru_RU-irina-medium.onnx")
    cfg = SynthesisConfig(length_scale=1.18, noise_scale=0.6, noise_w_scale=0.7)
    out, log = {}, []
    for p in phrases:
        t = stress_ru(p)
        chunks = list(v.synthesize(t, syn_config=cfg))
        audio = np.concatenate([c.audio_float_array for c in chunks])
        out[p] = to_mp3(audio, chunks[0].sample_rate)
        log.append(f"{p}\t{t}\t{''.join(sum(v.phonemize(t), []))}")
    open("ru_check.tsv", "w").write("\n".join(log))
    return out

def build_tj(phrases):
    import torch
    from transformers import VitsModel, AutoTokenizer
    tok = AutoTokenizer.from_pretrained("mms-tgk")
    m = VitsModel.from_pretrained("mms-tgk", use_safetensors=True).eval()
    m.speaking_rate = 0.88
    out = {}
    for p in phrases:
        clean = re.sub(r"[^\w\s̀-ͯ-]", " ", p.lower()).strip()
        torch.manual_seed(7)
        with torch.no_grad():
            wav = m(**tok(clean, return_tensors="pt")).waveform[0].numpy()
        try:
            out[p] = to_mp3(wav, m.config.sampling_rate)
        except Exception as e:
            print("FAIL", repr(p), repr(clean), wav.shape, flush=True)
    return out

if __name__ == "__main__":
    lang = sys.argv[1]
    phrases = json.load(open("phrases.json"))[lang]
    clips = build_ru(phrases) if lang == "ru" else build_tj(phrases)
    dest = sys.argv[2]
    with open(dest, "w") as f:
        f.write(f"(window.__AUDIO=window.__AUDIO||{{}}).{lang}=")
        json.dump(clips, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")
    print(lang, len(clips), os.path.getsize(dest))
