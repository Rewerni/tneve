"""Gera cues_reais.csv / cues_reais.json (fonte única de tempo do projeto).

Fonte 1: faster-whisper 'small' (int8), word_timestamps=True -> docs/asr/whisper_small_raw.json
Fonte 2: verificação manual do envelope RMS (janelas de 10 ms) + ffmpeg silencedetect
         (-30 dB / 60 ms e -35 dB / 120 ms). Ver docs/asr/envelope_check.png.
Quando a energia mostra um ataque/decay claro, ele prevalece sobre o Whisper ("whisper+energia").
"""
import csv, json, os
FPS = 30
AUDIO_DURATION_S = 19.566  # ffprobe (stream duration 19,5657 s; PCM decodificado 19,52 s) (ver docs/AUDITORIA.md)

# id, texto falado (oficial), início s, fim s, fonte, confiança, nota
W = [
 ("ainda","Ainda",0.08,0.36,"whisper+energia","alta","ataque real em 0,08 s (whisper 0,00)"),
 ("decidindo","decidindo",0.36,0.90,"whisper","média-alta",""),
 ("o_1","o",0.90,1.00,"whisper","média",""),
 ("que_1","que",1.00,1.02,"whisper","baixa","palavra átona muito curta"),
 ("fazer","fazer",1.02,1.28,"whisper","média-alta",""),
 ("hoje","hoje?",1.28,1.83,"whisper+energia","alta","decay até 1,83 s"),
 ("que_2","Que",2.32,2.40,"energia","média","whisper 2,24; ataque real 2,32"),
 ("tal","tal",2.40,2.54,"whisper","média",""),
 ("descobrir","descobrir",2.54,2.98,"whisper","alta",""),
 ("o_2","o",2.98,3.18,"whisper","média",""),
 ("que_3","que",3.18,3.26,"whisper","média",""),
 ("ta","tá",3.26,3.40,"whisper","média","whisper normalizou p/ 'está'; duração (140 ms) confirma 'tá'"),
 ("acontecendo","acontecendo",3.40,3.98,"whisper","alta",""),
 ("perto","perto",3.98,4.30,"whisper","alta",""),
 ("de","de",4.30,4.50,"whisper","alta",""),
 ("voce_1","você?",4.50,4.95,"whisper+energia","alta","decay até 4,95 s"),
 ("no","No",5.36,5.59,"whisper+energia","alta","ataque 5,36"),
 ("tneve_1","TNEVE,",5.59,6.22,"whisper+energia","média-alta","pronunciado 'Teneve'; oclusão do T em 5,59–5,65"),
 ("voce_2","você",6.22,6.68,"whisper","média","whisper p=0,53"),
 ("encontra","encontra",6.68,7.04,"whisper","alta",""),
 ("eventos","eventos,",7.04,7.82,"whisper+energia","alta","fricativa final até ~7,82"),
 ("explora","explora",7.86,8.32,"whisper+energia","alta","oclusão do /p/ em 8,00–8,11"),
 ("lugares","lugares",8.32,8.82,"whisper","alta",""),
 ("e_1","e",8.82,9.02,"whisper+energia","média","pausa 9,00–9,06"),
 ("descobre","descobre",9.04,9.58,"whisper+energia","alta",""),
 ("novas","novas",9.58,10.06,"whisper","alta",""),
 ("experiencias","experiências.",10.06,10.95,"whisper+energia","alta","cauda até 10,95"),
 ("tudo","Tudo",11.37,11.52,"energia","alta","whisper 11,24; ataque real 11,37"),
 ("pra","pra",11.52,11.80,"whisper","média","whisper normalizou p/ 'para'"),
 ("facilitar","facilitar",11.80,12.22,"whisper+energia","alta",""),
 ("seu","seu",12.25,12.54,"energia","média","whisper 12,36"),
 ("proximo","próximo",12.54,12.84,"whisper","alta",""),
 ("programa","programa.",12.84,13.56,"whisper+energia","alta","decay até 13,56"),
 ("baixe","Baixe",13.93,14.28,"whisper+energia","alta","ataque 13,93"),
 ("o_3","o",14.28,14.40,"whisper","média",""),
 ("app","app",14.40,14.62,"whisper","alta",""),
 ("e_2","e",14.62,14.82,"whisper","média",""),
 ("comece","comece",14.82,15.32,"whisper","alta",""),
 ("a","a",15.32,15.38,"whisper","média",""),
 ("explorar","explorar.",15.38,15.96,"whisper+energia","alta",""),
 ("tneve_2","TNEVE:",16.48,17.06,"energia","alta","whisper 16,36; ataque real 16,48"),
 ("descubra","Descubra",17.34,17.85,"whisper+energia","alta",""),
 ("sua","sua",17.85,18.10,"whisper+energia","média","whisper p=0,62"),
 ("proxima","próxima",18.10,18.53,"energia","média","oclusão do /p/ 18,11–18,24"),
 ("experiencia","experiência.",18.53,19.36,"whisper+energia","alta","fim da voz 19,36"),
]
PHRASES = [
 ("C01","Ainda decidindo o que fazer hoje?","ainda","hoje"),
 ("C02","Que tal descobrir o que tá acontecendo perto de você?","que_2","voce_1"),
 ("C03","No TNEVE, você encontra eventos,","no","eventos"),
 ("C04","explora lugares","explora","lugares"),
 ("C05","e descobre novas experiências.","e_1","experiencias"),
 ("C06","Tudo pra facilitar seu próximo programa.","tudo","programa"),
 ("C07","Baixe o app e comece a explorar.","baixe","explorar"),
 ("C08","TNEVE: Descubra sua próxima experiência.","tneve_2","experiencia"),
]
fr = lambda s: round(s * FPS)
words = [dict(id=i, text=t, start_s=a, end_s=b, start_f=fr(a), end_f=fr(b), source=src, confidence=c, note=n)
         for (i, t, a, b, src, c, n) in W]
byid = {w["id"]: w for w in words}
phrases = [dict(id=p, text=t, start_s=byid[a]["start_s"], end_s=byid[b]["end_s"],
                start_f=byid[a]["start_f"], end_f=byid[b]["end_f"]) for (p, t, a, b) in PHRASES]
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
meta = dict(fps=FPS, audio_file="public/audio/narracao.mp3", audio_duration_s=AUDIO_DURATION_S,
            duration_in_frames=-(-int(AUDIO_DURATION_S * 1000) * FPS // 1000),
            voice_first_onset_s=0.08, voice_last_offset_s=19.36,
            method="faster-whisper small int8 (word timestamps) + verificação manual por envelope RMS/silencedetect")
json.dump(dict(meta=meta, phrases=phrases, words=words),
          open(os.path.join(root, "src/data/cues_reais.json"), "w"), ensure_ascii=False, indent=1)
with open(os.path.join(root, "cues_reais.csv"), "w", newline="") as f:
    wr = csv.writer(f)
    wr.writerow(["tipo","id","texto","inicio_s","fim_s","inicio_frame","fim_frame","timecode_inicio","fonte","confianca","nota"])
    tc = lambda fr_: f"00:00:{fr_//FPS:02d}:{fr_%FPS:02d}"
    for p in phrases:
        wr.writerow(["frase",p["id"],p["text"],p["start_s"],p["end_s"],p["start_f"],p["end_f"],tc(p["start_f"]),"derivado das palavras","",""])
    for w in words:
        wr.writerow(["palavra",w["id"],w["text"],w["start_s"],w["end_s"],w["start_f"],w["end_f"],tc(w["start_f"]),w["source"],w["confidence"],w["note"]])
print(meta)
