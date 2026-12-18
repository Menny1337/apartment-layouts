"""Rebuild interactive models from the saved pre-window revision."""
import json,random,math
from pathlib import Path
from collections import defaultdict
from shapely.geometry import box
from shapely.ops import unary_union

def rects(clips):
    # Join touching room masks *inside* each tile. Only perimeter steps need
    # multiple boxes. Those boxes share one tile UV coordinate system.
    xs=sorted({p for a,b,c,d,_ in clips for p in (a,c)})
    out=[]
    for x,u in zip(xs,xs[1:]):
        runs=[]
        for y,v in sorted((b,d) for a,b,c,d,_ in clips if a<=x and c>=u):
            if runs and runs[-1][1]>=y:runs[-1][1]=max(runs[-1][1],v)
            else:runs.append([y,v])
        for y,v in runs:
            prev=next((q for q in out if q[2]==x and q[1]==y and q[3]==v),None)
            if prev:prev[2]=u
            else:out.append([x,y,u,v])
    return out

def finish_floor(d,orig):
    groups={int(n.split()[-1])-1:b for n,l,b in d['parts'] if l=='Floors'}
    palette=['968879','96897a','978b7b','918576'] if orig else ['aca79f','aaa59d','aea9a1','aba79f']
    step=6000
    phase=(round(d['floors'][1][3]*10000)-5800)%step
    d['tileGrid']=[step/10000,phase/10000]
    gap=12
    cells=defaultdict(list)
    for k,(*bounds,name) in enumerate(d['floors']):
        a,b,c,e=[round(x*10000) for x in bounds]
        base=groups[k][0]
        assert abs(base[0]-(a+c)/20000)<1e-5
        groups[k][:]=[base]
        for i in range(a//step,(c-1)//step+1):
            for j in range((b-phase)//step,(e-phase-1)//step+1):
                x,y=i*step,j*step+phase
                A,B,C,D=max(a,x+gap),max(b,y+gap),min(c,x+step-gap),min(e,y+step-gap)
                if C>A and D>B:cells[i,j,name=='Bath'].append((A,B,C,D,k))
    faces=[]
    for (i,j,bath),clips in cells.items():
        color='e2dbcb' if bath else palette[(i*3+j*j+j*i)%4]
        for a,b,c,e in rects(clips):
            def weight(r):
                x,y,u,v,k=r
                area=max(0,min(u,c)-max(a,x))*max(0,min(v,e)-max(y,b))
                return (area>0 and k in (3,4,5,6),area)
            k=max(clips,key=weight)[-1]
            h=.002 if orig else .005
            groups[k].append([(a+c)/20000,(b+e)/20000,-h,(c-a)/10000,(e-b)/10000,h,color,0,'b',0])
            faces.append(box(a,b,c,e))
    union=unary_union(faces)
    assert union.area==sum(p.area for p in faces)
    masks=unary_union([box(*(round(p*10000) for p in v[:4])) for v in d['floors']])
    ideal=unary_union([box(i*step+gap,j*step+phase+gap,(i+1)*step-gap,(j+1)*step+phase-gap) for i,j,b in cells])
    assert union.equals(ideal.intersection(masks))
    # No intermediate seams between the fridge, entry and window.
    run=sorted((round(y-h/2,5),round(y+h/2,5)) for g in groups.values() for x,y,z,w,h,*_ in g[1:] if abs(x+.93)<w/2)
    assert all(abs(end-start-.5976)<1e-5 for start,end in run[1:-1]),run
    assert abs(run[-1][1]-run[-1][0]-.5788)<1e-5
    print('Tile field',len(faces),'faces;',len(run)-2,'full rows plus perimeter cuts. End intervals:',run[-4:])

def corner(d):
    # Outer wall lines stay fixed. The jambs now meet the adjacent wall and
    # the return meets the end sash at a single square corner post.
    parts={n:b for n,l,b in d['parts']}
    remove={'Utility return 14','Laundry light 16','Laundry light 17'}
    d['parts']=[p for p in d['parts'] if p[0] not in remove]
    d['walls']=[w for w in d['walls'] if not (w[0]=='y' and abs(w[1]-3.61)<.001 or w[0]=='x' and abs(w[1]+5.17)<.001)]
    d['walls'].append(['x',-5.17,3.51,3.71,.2,True])
    parts['Utility return 15'][:]=[[3.61,-5.17,0,.2,.2,.32,'786e63',0,'b',0],
      [3.551,-5.111,.32,.082,.082,2.28,'fbfaf6',0,'b',0]]
    for front in (True,False):
        name='Window / '+('Laundry light' if front else 'Utility return')
        axis,wall,lo,hi=('y',3.61,-5.07,-3.24) if front else ('x',-5.17,2.29,3.51)
        op=next(w for w in d['openings'] if w[1]==axis and abs(w[2]-wall)<.001)
        op[3:]=[lo,hi,.20,.32,2.57,2]
        mid=(lo+hi)*.5
        width=hi-lo
        b=parts[name];b.clear()
        def bar(at,z,w,h,depth,color='fbfaf6',offset=0):
            p=[3.551+offset,at,z,depth,w,h] if front else [at,-5.111-offset,z,w,depth,h]
            b.append([round(v,6) for v in p]+[color,0,'b',0])
        bar(mid,0,width,.32,.2,'786e63',.059)
        bar(mid,2.57,width,.03,.2,'f4f1e9',.059)
        bar(mid,.30,width,.04,.134)
        bar(mid,.34,width,.048,.093)
        bar(mid,2.50,width,.07,.105,offset=-.012)
        for pos in [lo+.024,mid,hi-.024]:
            bar(pos,.388,.048,2.112,.082)
        for pos,dev in [(mid-width*.25,-.014),(mid+width*.25,.014)]:
            bar(pos+(.012 if pos<mid else -.012),.388,width*.5-.072,2.112,.009,'b8ddeb',dev)
        for at in [lo+.055,hi-.055]:
            bar(at,1.14,.014,.102,.018,'908f8a',-.042)
        if front:
            for i in range(1,19):
                bar(lo+i*width/19,.36,.009,2.18,.012,'96968d',.146)
            for z in [1.095,2.285]:bar(mid,z,width,.013,.013,'96968d',.147)
    # Paired window boxes from IMG_7218, set outside the sliding panes.
    b=parts['Window / Laundry light']
    r=random.Random(7218)
    for y in [-4.61,-3.70]:
        b.extend([[3.695,y,1.025,.14,.695,.11,'eceae2',.009,'b',0],
                  [3.695,y,1.13,.158,.724,.022,'faf9f1',.005,'b',0]])
        for i in range(17):
            v=y+.038*(i-8)
            b.append([3.661+r.uniform(-.021,.03),v,1.132+r.uniform(-.01,.024),.096,.082,.061,r.choice(['47603a','365337','718058']),0,'e',r.uniform(0,3)])
            if i%3==0:b.append([3.665,v,1.176+r.random()*.022,.049,.053,.047,'f4edda',0,'e',0])
for layout in ['original','studio','office']:
    f=Path(layout+'.json')
    d=json.loads((Path('before_window')/f).read_text())
    finish_floor(d,layout=='original')
    corner(d)
    f.write_text(json.dumps(d,separators=(',',':')))

