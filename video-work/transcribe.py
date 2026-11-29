import json
from faster_whisper import WhisperModel
m=WhisperModel('medium',compute_type='int8')
import numpy as np
a=np.fromfile('audio16k.raw',dtype=np.float32)
segs,info=m.transcribe(a,language='ur',word_timestamps=True,vad_filter=False,beam_size=5)
words=[];sents=[]
for s in segs:
    sents.append({'text':s.text.strip(),'start':round(s.start,3),'end':round(s.end,3)})
    for w in s.words: words.append({'w':w.word.strip(),'start':round(w.start,3),'end':round(w.end,3)})
json.dump({'words':words,'sentences':sents,'duration':len(a)/16000},open('analysis/transcript_raw.json','w'),ensure_ascii=False,indent=1)
print(len(words),len(sents),len(a)/16000)
