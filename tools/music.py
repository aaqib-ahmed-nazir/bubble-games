"""Render Bubble Kart's original looping stereo scores with NumPy and ffmpeg."""
from pathlib import Path
import numpy as np
import subprocess

RATE=44100
rng=np.random.default_rng(28)
TAU=2*np.pi
# Each group of eight scale degrees describes one bar (- = rest).
scores=[
 (132,62,[0,2,4,7,9], [0,5,7,0,9,5,2,7],
 ['024-3-21','0-2-456-','5-31-312','0--2342-','465-4-32','3-2-10-2','142-31-3','4--3-12-',
 '5-67-654','3-53-2-0','13-643-1','2--0-243','64-536-4','532-02-3','1-314-31','3---12-4']),
 (144,59,[0,2,3,5,7,8,10], [0,8,3,10,0,5,8,7],
 ['4-72-467','8-74-21-','2-46-97-','6-47-6-4','074-267-','5-37-543','2-50-235','4---6-42',
 '729-74-6','8-758-97','946-79-6','7-64-21-','0-24-67-','835-72-3','512-17-5','4--64-2-']),
 (154,65,[0,2,4,5,7,9,11], [0,7,9,5,2,7,0,7],
 ['2-20-247','6-46-421','0-07-42-','3-5-32-1','1-31-358','7-64-61-','2-47-420','1--64-3-',
 '742-47-9','6-416-41','5-75-420','3-20-358','531-358-','641-24-6','7-9-742-','1--34-61'])]
scores.extend([
 (146,57,[0,2,3,5,7,8,10],[0,8,3,10,5,8,10,7],
 ['047-6-42','578-754-','29-742-4','1-467-61','3-57-853','57-875-3','6-16-841','4--63-21',
 '747-9-76','8-57-857','924-67-4','164-91-6','5-38-531','08-5785-','6-79-164','43-2--46']),
 (126,60,[0,2,4,5,7,9,10],[0,0,5,0,7,5,0,7],
 ['2--34-62','0-27-420','3-55-753','62-420--','1-46-41-','537-52-3','20-46-70','4--1-62-',
 '47-976-4','620-3462','357-53-7','2--0-462','146-4-61','753-53-0','627-02-4','6--4-1-3']),
 (138,62,[0,2,4,7,9],[0,9,5,7,0,5,2,7],
 ['32-15-32','4--624-0','2-45-654','3-13-210','02-352-3','4-652-45','1-46-421','3---1-20',
 '7-653-52','4-64-210','5-24-675','63-13-21','5-327-53','64-5-245','142-61-4','31-232-1'])
])
scores.extend([
 # Whisker Reef. Swung steel pans answer a descending bass line.
 (135,60,[0,2,4,5,7,9,10],[0,9,5,7,0,5,2,7],
 ['4-247-54','2--01-20','352-530-','1--43-21','47-97-42','3-23-57-','12-513-5','46-1--34',
 '7-427-97','5--24-52','83-583-5','4-16-764','20-47-42','3-52-35-','14-61-43','1--43-1-']),
 # Orbital Express. Straight four-on-the-floor and a rising minor arpeggio.
 (150,57,[0,2,3,5,7,8,10],[0,0,8,10,0,3,5,7],
 ['0-4-72-4','9074-2-6','527-5-32','1-461647','02-4-716','2-47-946','358-3-51','4-21--64',
 '74-7-907','24-74-21','52-7-835','61-864-1','02-4-764','2479-42-','83-5-318','46--14-6']),
 # Bubble's Den. Short notes with an octave leap on the pickup.
 (144,62,[0,2,4,5,7,9,11],[0,5,2,7,9,5,0,7],
 ['2-20-4-7','3-53-2-0','12-345-3','16-4-12-','570-54-2','3-5-750-','2-40-247','4--16-41',
 '72-474-0','35-853-5','13-518-3','4-6124-6','57-975-4','3-25-30-','742-04-2','1-4-1--4'])
])
def render(index,bpm,root,scale,bass,patterns):
 style=[0,1,2,1,0,2,0,1,2][index]
 if index>=6:
  rng_local=np.random.default_rng(28+index)
 else:rng_local=rng
 beat=60/bpm
 size=round(32*4*beat*RATE)
 out=np.zeros((size,2))
 def note(start,length,pitch,level,kind,pan=0):
  n=round(RATE*length*beat);t=np.arange(n)/RATE
  f=440*2**((pitch-69)/12)
  p=TAU*f*t
  if kind=='kick':
   wave=np.sin(TAU*(53*t+2.5*(1-np.exp(-t*47))))*np.exp(-t*13)
  elif kind=='snare':
   wave=(rng_local.normal(size=n)*.49+np.sin(190*t*TAU)*.62)*np.exp(-t*18)
  elif kind=='hat':
   wave=np.diff(rng_local.normal(size=n+1))*np.exp(-t*48)
  elif kind=='bass':
   wave=(np.sin(p)+.35*np.sin(p*2)+.17*np.sin(p*3))*np.exp(-t*3)
  elif kind=='chord':
   wave=(np.sin(p)+np.sin(p*1.005)+.32*np.sin(p*2))*np.exp(-t*7)
  elif kind=='pluck':
   wave=np.sin(p+.9*np.sin(p*2.01)*np.exp(-t*10))*np.exp(-t*6)
  elif index==6:
   wave=(np.sin(p+.7*np.sin(2.006*p)*np.exp(-t*16))+.33*np.sin(2.003*p)+.16*np.sin(p*3.96)*np.exp(-t*8))*np.exp(-t*4.7)
  elif index==7:
   wave=(np.sin(p)+.36*np.sin(p*1.012)+.26*np.sin(2*p+.45*np.sin(t*23))+.16*np.sin(3*p))*np.exp(-t*2.8)
  elif index==8:
   wave=(np.sin(p+.22*np.sin(t*34))+.37*np.sin(3.01*p)+.15*np.sin(4*p))*np.exp(-t*5.6)
  elif index==3:
   wave=(np.sin(p)+.4*np.sin(p*1.006)+.28*np.sin(2*p+.4*np.sin(t*29)))*np.exp(-t*2.8)
  elif index==4:
   wave=(np.sin(p+.7*np.sin(2*p)*np.exp(-t*11))+.3*np.sin(3*p))*np.exp(-t*5)
  elif index==5:
   wave=(np.sin(p)+.32*np.sin(2.01*p)+.18*np.sin(3.02*p))*np.exp(-t*5)
  elif index==0:
   wave=(np.sin(p+.56*np.sin(p*2.02)*np.exp(-t*12))+.27*np.sin(p*3))*np.exp(-t*4)
  elif index==1:
   wave=(np.sin(p)+.35*np.sin(p*2)+.23*np.sin(p*4.01)*np.exp(-t*8))*np.exp(-t*3.5)
  else:
   wave=sum(np.sin(p*k+.05*np.sin(t*36))/k for k in (1,3,5,7))*np.exp(-t*3)
  wave*=np.minimum(1,t*340)*np.minimum(1,(n/RATE-t)*28)*level
  at=round(start*beat*RATE)%size
  data=wave[:,None]*np.array([1-pan,1+pan])
  end=min(n,size-at)
  out[at:at+end]+=data[:end]
  if end<n:out[:n-end]+=data[end:]
 def degree(i):return root+scale[i%len(scale)]+12*(i//len(scale))
 for bar in range(32):
  start=4*bar
  r=bass[bar%8]
  minor=r in ([2,9],[0,5],[2,9])[style]
  chord=[root+r-12+k for k in [0,3 if minor else 4,7,10 if r==7 else 14]]
  for t in ([0,1.5,2,3.5],[0,1,2,3],[0,.75,2,2.75])[style]:
   note(start+t,.8,0,.52,'kick')
  for t in [1,3]:note(start+t,.55,0,.29,'snare')
  for j in range(8):
   note(start+j/2,.21,0,.06 if j%2 else .024,'hat',.22)
   if bar%8==7 and j>=6:note(start+j/2+.25,.25,0,.22,'snare')
  for j,t in enumerate(([0,.75,1.5,2.5,3.5],[0,.5,1.5,2,2.5,3.5],[0,1,1.75,2.5,3.25])[style]):
   note(start+t,.44,root+r-24+[0,7,12,0,7,12][j],.28,'bass')
  for t in ([.5,1.5,2.5,3.5],[0,1.75,3],[.5,1.25,2.5,3.5])[style]:
   for j,c in enumerate(chord):note(start+t,.68,c,.063,'chord',-.36+.2*j)
  if bar>=8:
   for j in range(8):note(start+j/2,.56,chord[(j*3+bar)%4]+12,.095,'pluck',.5)
  line=patterns[(bar+(4 if 16<=bar<24 else 0))%16]
  for j,k in enumerate(line):
   if k=='-':continue
   t=start+j/2+(.065 if j%2 and index in [0,6,8] else 0)
   d=int(k)
   length=.85 if j<7 and line[j+1]=='-' else .46
   if not 16<=bar<20:note(t,length,degree(d),.245,'lead',-.12)
   if bar>=20 or bar%4==3:note(t,length,degree(d-2),.12,'pluck',.32)
   if bar in [7,15,23,31] and j==7:note(t+.25,.22,degree(d+1),.14,'lead')
 for delay,mix in [(.17,.095),(.33,.055),(.51,.035)]:
  out+=mix*np.roll(out[:,::-1],round(delay*RATE),axis=0)
 pcm=(np.tanh(out*1.18)*30000).astype('<i2')
 target=Path(__file__).resolve().parents[1]/'public'/f'course{index}.mp3'
 subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar',str(RATE),'-ac','2','-i','-','-b:a','160k',str(target)],input=pcm.tobytes(),check=True)
if __name__=="__main__":
 for i,score in enumerate(scores):render(i,*score)
