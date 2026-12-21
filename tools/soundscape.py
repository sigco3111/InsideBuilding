"""Edition of the CC0 location recordings credited in SOUND.md.
Use the numbered HQ previews in build/sounds. No audio is fetched at runtime."""
import json, subprocess, shutil, math
from pathlib import Path
import numpy as np
root=Path(__file__).resolve().parents[1]
out=root/'src'/'audio';out.mkdir(exist_ok=True)
original=root/'build'/'sounds'
shutil.copyfile(original/'Blues.ogg',out/'music.ogg')
sr=24000
sources=[
 ('avenue',345026,17,23,122,5000,True,'1층과 거리'),
 ('office',541117,4,28,119,5400,True,'사무실의 웅성거림'),
 ('discussion',453948,12,32,154,2300,True,'회의실과 대화 자리'),
 ('cafe',404478,4,31,131,6500,True,'베이커리와 북카페의 대화'),
 ('roof',567695,2,29,68,5200,True,'옥상 정원의 먼 교통 소리'),
 ('fitness',204490,14,24,86,6100,True,'피트니스 스튜디오의 기계음'),
 ('stride',703730,5,22,74,3700,True,'러닝머신을 달리는 발소리'),
 ('keys',450282,2,26,220,9500,True,'개발팀 키보드'),
 ('pen',336381,1,26,230,8200,True,'디자인팀 스케치'),
 ('steam',267626,4.08,4.4,390,8200,False,'우유 스티머'),
 ('weights',707798,27.69,3.56,83,7200,False,'웨이트 기구'),
 ('pages',336373,4.35,2.68,240,8100,False,'책 넘김'),
 ('clink',744801,4.65,4.89,142,8600,False,'커피잔과 음료'),
 ('pool',218168,11.12,1.6,132,9100,False,'당구공 충돌'),
 ('doors',476800,2.16,3.2,128,7800,False,'승강기 도착과 문 열림'),
 ('spoon',406339,.27,2.27,133,9100,False,'잔을 젓는 스푼')]
for name,id,at,dur,hp,lp,loop,_ in sources:
 src=original/(str(id)+'.mp3')
 raw=subprocess.check_output(['ffmpeg','-loglevel','error','-ss',str(at),'-t',str(dur),'-i',str(src),'-ac','1','-ar',str(sr),'-af',f'highpass=f={hp},lowpass=f={lp}','-f','f32le','-'])
 x=np.frombuffer(raw,'<f4').copy()
 assert len(x)>.94*sr*dur,name
 if loop:
  size=round(sr*(.27 if name=='stride' else 1.75))
  blend=np.linspace(0,np.pi/2,size)
  x[:size]=x[:size]*np.sin(blend)+x[-size:]*np.cos(blend)
  x=x[:-size]
 else:
  x[:240]*=np.linspace(0,1,240)
  x[-6000:]*=np.linspace(1,0,6000)
 gain=(.104 if loop else .136)/np.sqrt(np.mean(x*x))
 y=.86*np.tanh(x*gain/.86)
 subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(sr),'-ac','1','-i','pipe:0','-codec:a','libopus','-b:a','42k','-application','audio',str(out/(name+'.ogg'))],input=y.astype('<f4').tobytes(),check=True)
 print(name,round(len(y)/sr,3),round(np.max(abs(y)),2))
if (original/'choices.json').exists():
 lookup=json.loads((original/'choices.json').read_bytes())
 notes="""# Inside Building 음악과 현장 녹음

## 배경음악

**Blues** · [Patrick de Arteaga](https://patrickdearteaga.com/) · [무료 게임 음악 목록](https://patrickdearteaga.com/en/royalty-free-music/) · [무료 라이선스 조건](https://patrickdearteaga.com/en/licensing/)

원곡의 128초 루프를 사용합니다. 저작자와 사이트 링크를 게임의 음량 설정 및 도움말에 표기합니다. 무료 조건으로 상업용 게임과 크레딧이 포함된 플레이 영상에 사용할 수 있습니다. 게임을 외부에 제공할 때에도 이 표기를 보존합니다. 영상에는 설명에도 ‘Music by Patrick de Arteaga — https://patrickdearteaga.com/’를 기재하세요. 음원만 따로 재판매하거나 재라이선스하지 않습니다.

## 효과음

다음 녹음은 각각 Freesound에 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)으로 공개되었습니다. 허락된 권리 범위에서 게임, 상업용 영상과 편집한 음원의 재배포에 사용할 수 있습니다. 필수 표기는 없으나 녹음자를 아래에 남깁니다. 미리듣기용 고음질 MP3의 일부를 잘라 필터와 음량을 조정하고 환경음의 앞뒤를 교차시켜 Ogg Opus로 인코딩했습니다. 한국어 대사를 녹음한 성우는 없습니다. 회의와 카페의 말소리는 다양한 언어가 섞인 실내 분위기 녹음입니다.

|장면|녹음자와 원본|게임용 파일|사용 구간(초)|
|---|---|---|---|
"""
 for name,id,at,dur,hp,lp,loop,desc in sources:
  title,url,_=lookup[str(id)];author=url.split('/')[4]
  notes+=f'|{desc}|[{author} · {title}]({url})|{name}.ogg|{at} ~ {at+dur:.2f}|\n'
 (root/'SOUND.md').write_text(notes,encoding='utf8')
