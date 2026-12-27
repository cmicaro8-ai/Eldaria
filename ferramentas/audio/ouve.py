import sys,subprocess,numpy as np
def le(f):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
from faster_whisper import WhisperModel
m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=3)
for f in sys.argv[1:]:
    s,i=m.transcribe(le(f),language='ja',beam_size=3,condition_on_previous_text=False,without_timestamps=True)
    print(f,'|',''.join(x.text for x in s),flush=True)
