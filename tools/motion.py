"""Build the web motion library from the unmodified Town Story Engine Bounce modules.
Only Python's standard library is required. The runtime samples the resulting tracks.
"""
from pathlib import Path
import sys, json, math, random
ROOT=Path(__file__).resolve().parents[1]
ENGINE=ROOT/'engine'/'bounce'
sys.path[:0]=[str(ENGINE/'core'),str(ENGINE/'moves')]
import anim, act, jump, walk, fall

random.seed(2026)
RATE=30
motions={}

def bake(key,length,fn,init='rest'):
    S=anim.Scene(key,length+1/RATE)
    a=S.actor('lead')
    a.key(0,act.POSES[init] if type(init)==str else init)
    fn(a,S)
    data=S.bake(RATE)
    f=[]
    for row in data['frames']:
        state=row['actors']['lead']
        # Right-handed mapping, z-up to y-up. Euler order follows the original rig.
        x,y,z=state['loc']
        v=[-x,z,y,state['yaw']]
        for part in ('Torso','Head','Left Arm','Right Arm','Left Leg','Right Leg'):
            ex,ey,ez=state['joints'][part]; v += [-ex,ez,ey]
        assert all(math.isfinite(k) for k in v)
        f.append([round(k*1000) for k in v])
    motions[key]={'f':f,'events':[[round(e['t'],4),e['name']] for e in data['events']]}

def sequence(name,items,duration=2,init='rest'):
    def build(a,S):
        for t,pose in items:
            if callable(pose):pose(a,t)
            else: act.pose(a,t,pose)
    bake(name,duration,build,init)

def shake(a,t):
    act.look(a,t,turn=22,nod=-5,tilt=4)
    act.look(a,t+.32,turn=-24,nod=4,tilt=-8)
    act.look(a,t+.63,turn=3,nod=-1,tilt=1)

def joy(a,t):
    for i in range(4):
        a.move(t+i*.29,.085,{'head.nod':-14,'torso.pitch':-5,'root.z':.085,'legs.swing':-5,'arms.swing':24,'arms.raise':22})
        a.move(t+i*.29+.12,.09,{'head.nod':8,'torso.pitch':11,'root.z':-.03,'legs.swing':11,'arms.swing':63,'arms.raise':6})

def clap(a,t):
    for i in range(3):
        a.move(t+i*.38,.12,{'head.nod':4,'arms.swing':80,'arms.twist':(-12,-12),'arms.raise':(4,4)})
        a.move(t+i*.38+.17,.09,{'head.nod':-4,'arms.swing':76,'arms.twist':(62,62),'arms.raise':(1,1),'torso.pitch':3,'legs.swing':3})
        a.event(t+i*.38+.30,'clap')

def running(a,S):
    walk.walk(a,0,0,40,scene=S,gait='run',stop_at_end=False)

def walking(a,S):
    walk.walk(a,0,0,30,scene=S,gait='walk',stop_at_end=False)

sequence('hello',[(.16,lambda a,t:act.wave(a,t,side='l',n=3)),(1.41,'hips'),(1.59,act.nod)],2,{'larm.raise':-34,'larm.swing':155,'rarm.raise':10,'head.tilt':-7,'torso.roll':3,'lleg.swing':-8,'rleg.swing':13})
sequence('wave',[(.16,lambda a,t:act.wave(a,t,n=3)),(1.48,'hips')])
sequence('look',[(.13,shake),(.94,'think'),(1.50,act.nod)],2,'hips')
sequence('think',[(.15,'think'),(.65,lambda a,t:act.look(a,t,turn=15,nod=-8,tilt=-8)),(1.35,'shrug')])
sequence('shock',[(.12,act.shock),(.72,'shrug'),(1.0,shake),(1.78,'hands_on_head')])
sequence('up',[(.06,lambda a,t:act.look(a,t,turn=12,nod=-29,tilt=5)),(.47,'both_arms_up'),(.95,lambda a,t:act.look(a,t,turn=-9,nod=-15,tilt=-4)),(1.54,'shrug')])
sequence('laugh',[(.11,joy),(1.39,'both_arms_up'),(1.72,act.nod)])
sequence('clap',[(.1,clap),(1.47,'tada')])
sequence('proud',[(.12,'hips'),(.46,act.nod),(.94,'arms_crossed'),(1.55,act.nod)])
sequence('deny',[(.09,'arms_crossed'),(.42,shake),(1.34,'hips'),(1.58,act.nod)])
sequence('point',[(.15,lambda a,t:act.point(a,t,(2,3))),(.88,'hips'),(1.25,act.nod)],2,'hips')
sequence('cover',[(.1,'facepalm'),(.8,'hands_on_face'),(1.52,'shrug')])
sequence('chief',[(.11,'point'),(.49,act.nod),(.99,'arms_crossed'),(1.21,shake)],2,'hips')
sequence('rest',[(.17,act.nod),(.75,'hips'),(1.00,lambda a,t:act.look(a,t,turn=18,nod=-4)),(1.48,'rest')])
sequence('sneeze',[(.08,{'head.nod':-22,'arms.raise':24,'torso.pitch':-12}),(.44,{'head.nod':19,'arms.swing':95,'arms.twist':22,'torso.pitch':27}),(.73,'tada'),(1.1,'hands_on_head'),(1.6,'shrug')])
sequence('whistle',[(.11,{'rarm.swing':131,'rarm.twist':39,'larm.raise':10,'head.tilt':6,'head.nod':-7}),(.94,'point'),(1.43,'shrug')])
sequence('dance',[(.06,'flex_r'),(.37,'flex_l'),(.67,'flex_r'),(.99,'flex_l'),(1.28,'both_arms_up'),(1.65,'hips')])
sequence('fly',[(.12,'tada'),(.53,{'arms.raise':85,'head.nod':2,'torso.roll':9}),(.89,'flex_r'),(1.19,'flex_l'),(1.58,'tada')],2,'shrug')
bake('jump',1.3,lambda a,S:jump.jump(a,.15,height=1.36,scene=S))
bake('hop',1.15,lambda a,S:(jump.hop(a,.09,.45,scene=S),jump.hop(a,.6,.58,scene=S)))
bake('fall',1.65,lambda a,S:fall.fall_back(a,.32,scene=S))
bake('run',1.65,running)
bake('walk',2,walking)
# One short anticipating pose. This also serves as a stress-free base for close-ups.
bake('idle',2,lambda a,S:a.move(.1,.4,{'head.nod':-2,'arms.raise':6,'head.tilt':-2}))
path=ROOT/'assets'/'motion.json'
path.write_text(json.dumps({'fps':RATE,'motions':motions},separators=(',',':')))
print(f'{len(motions)} actions, {sum(len(d["f"]) for d in motions.values())} frames, {path.stat().st_size} bytes')
