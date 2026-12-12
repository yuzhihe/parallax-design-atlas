"""Restore local media from pinned public releases for offline preview."""
from pathlib import Path
from urllib.request import urlopen
from io import BytesIO
from zipfile import ZipFile
import subprocess
import tempfile

root = Path(__file__).resolve().parent

def fetch(url):
    with urlopen(url, timeout=90) as response:
        return response.read()

def source(repo, revision):
    archive = ZipFile(BytesIO(fetch(f'https://codeload.github.com/{repo}/zip/{revision}')))
    return {path.split('/',1)[1]:archive.read(path) for path in archive.namelist() if '/' in path and not path.endswith('/')}

def save(name,data):
    path=root/name
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_bytes(data)

if __name__=='__main__':
    for path,ref in [('arc','PIA08832'),('shadow','PIA08329')]:
        save(path+'.jpg',fetch(f'https://images-assets.nasa.gov/image/{ref}/{ref}~orig.jpg'))
    for path,ref in [('snow','DP204373_CRD'),('river','DP152434_CRD'),('fan','DP153573')]:
        save('web/zen/'+path+'.jpg',fetch(f'https://images.metmuseum.org/CRDImages/as/web-large/{ref}.jpg'))
    for name,data in source('codrops/ContentLayoutTransition','ef96cdc22f1d7b8b426f73283c6c70e163eb9b29').items():
        if name.startswith('dist/') and name.endswith(('.jpg','.ico')):
            save('web/tanaka/'+Path(name).name,data)
    for name,data in source('codrops/astro-shop-view-transitions','0b431f92e10c693e156ee7644ac0f9f179407b04').items():
        if name.startswith('public/products/') and name.endswith('.webp'):
            save('web/form/products/'+Path(name).name,data)
    north=source('codrops/atelier-north','6703fc3f15ec92979964070814a99855d0baa38f')
    for name in ['project01.DhNzZ2PT.jpg','project02.BYYaIvGS.jpg','project03.CHU_m_Lw.jpg','project04.B8-RX17o.jpg','project05.FGyTdRVy.jpg']:
        save('web/north/_astro/'+name,north['src/assets/'+name.split('.')[0]+'.jpg'])
    for name,pkg,font in [('web/north/anton','@fontsource/anton@5.3.1','anton-latin-400'),('web/north/kode','@fontsource-variable/kode-mono@5.3.2','kode-mono-latin-wght'),('web/zen/lora','@fontsource-variable/lora@5.3.1','lora-latin-wght')]:
        save(name+'.woff2',fetch(f'https://cdn.jsdelivr.net/npm/{pkg}/files/{font}-normal.woff2'))
    track=source('codrops/RecordPlayer','a1800e688afe8b82d042a861c83679224f0deaf7')['mp3/Old_Man_and_the_Sea_II.mp3']
    with tempfile.TemporaryDirectory() as tmp:
        mp3=Path(tmp)/'track.mp3'
        mp3.write_bytes(track)
        subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(mp3),'-t','35','-af','afade=t=out:st=32:d=3','-b:a','96k',str(root/'controls/sea.mp3')],check=True)
