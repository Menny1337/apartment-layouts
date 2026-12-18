import json,sys,time,urllib.request as U,urllib.error as E,base64
from pathlib import Path
base='http://127.0.0.1:49197'
qa=Path('iphone-pass')
def send(path,payload=None,method='POST'):
 req=U.Request(base+path,data=json.dumps(payload).encode() if payload!=None else None,headers={'Content-type':'application/json'},method=method)
 try:result=json.load(U.urlopen(req,timeout=50))
 except E.HTTPError as ex:raise Exception(ex.read().decode()[:470])
 return result['value']
def js(s):return send(sid+'/execute/sync',{'script':s,'args':[]})
def wait(s,n=50):
 for i in range(n):
  if js('return !!('+s+')'):return
  time.sleep(.35)
 raise Exception(str(js("return [document.title,window.testStats?.(),document.body.innerText.slice(0,120)]")))
def click(id):
 el=send(sid+'/element',{'using':'css selector','value':'#'+id})
 send(sid+'/element/'+list(el.values())[0]+'/click',{})
def snap(name):
 (qa/(name+'.png')).write_bytes(base64.b64decode(send(sid+'/screenshot',None,'GET')))
def state(label):
 time.sleep(1.35)
 v=js('return testStats()');print(label,v,flush=True);return v
def load(path):
 send(sid+'/url',{'url':path})
 wait('window.ready && document.querySelector("#walkUI")?.offsetWidth')
def prepare():
 file=Path('testsite/Apartment.html').read_text()
 f=file.replace('<meta charset="UTF-8">','<meta charset="UTF-8"><script>'+Path('iphone-pass/meter.js').read_text()+'</script>')
 assert 'testStats' in f
 Path('testsite/meter.html').write_text(f)
if __name__=='__main__':
 prepare()
 caps={"browserName":"Safari","platformName":"iOS","safari:useSimulator":True,"safari:deviceName":"Walk Audio QA"}
 driver=send('/session',{'capabilities':{'alwaysMatch':caps}})
 sid='/session/'+driver['sessionId'];print('driver',driver['capabilities'].get('platformVersion'),flush=True)
 try:
  load('http://127.0.0.1:49198/meter.html?layout=original&light=gold#walk')
  mode=sys.argv[1]
  state('initial');snap('ios-'+mode)
  click('walkSound');on=state('first tap')
  click('walkSound');off=state('second tap')
  if mode!='before':
   assert on['state']=='running' and max(on['levels'])>.002 and on['on']=='true'
   assert off['on']=='false' and max(off['levels'][-4:])<.0002
   click('walkSound');state('restart')
   click('walkMusic');state('no music');click('walkMusic');state('music')
   click('walkExit');state('exit')
   click('walk');state('re-enter')
 finally:send(sid,None,'DELETE')
