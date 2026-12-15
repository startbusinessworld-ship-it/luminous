import sys, json, sherpa_onnx, soundfile as sf
m="/tmp/asr/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8/"
r=sherpa_onnx.OfflineRecognizer.from_transducer(encoder=m+"encoder.int8.onnx",decoder=m+"decoder.int8.onnx",joiner=m+"joiner.int8.onnx",tokens=m+"tokens.txt",model_type="nemo_transducer",num_threads=4)
for f in sys.argv[1:]:
    a,sr=sf.read(f,dtype="float32")
    s=r.create_stream(); s.accept_waveform(sr,a); r.decode_stream(s)
    res=s.result
    # build words from tokens
    words=[]; 
    for tok,t in zip(res.tokens,res.timestamps):
        if tok.startswith(" ") or not words: words.append([t,tok.strip()])
        else: words[-1][1]+=tok
    out=f.replace(".wav",".words.json")
    json.dump(words,open(out,"w"))
    print("==",f); print(res.text)
    print(" ".join(f"{w}@{t:.2f}" for t,w in words))
