import zipfile,glob,pathlib,struct
from pathlib import Path
with zipfile.ZipFile('android/original/Prosvjetar_0.3.apk') as src, zipfile.ZipFile('Prosvjetar-0.33-unsigned.apk','w') as out:
 for info in src.infolist():
  n=info.filename
  if n.startswith('META-INF/'):continue
  data=src.read(n)
  if n=='classes.dex':data=Path('build/classes.dex').read_bytes()
  if n=='AndroidManifest.xml':
   assert data[2444:2448]==struct.pack('<I',22)
   data=data[:2444]+struct.pack('<I',35)+data[2448:]
   assert data.count('0.21'.encode('utf-16le'))==1
   data=data.replace('0.21'.encode('utf-16le'),'0.33'.encode('utf-16le'))
  if n=='assets/index.html':data=data.replace(b'<script src="bundle.js">',b'<script src="schools.js"></script><script src="bundle.js">')
  if n in ['assets/'+i for i in ['style.css','bundle.js','update.js']]:data=Path('docs/'+n[7:]).read_bytes()
  if info.compress_type==0:
   pad=(-(out.fp.tell()+30+len(n)))%4
   info.extra=struct.pack('<HH',0xffff,pad)+bytes(pad) if pad else b''
  out.writestr(info,data)
 out.write('docs/schools.js','assets/schools.js',zipfile.ZIP_DEFLATED)
