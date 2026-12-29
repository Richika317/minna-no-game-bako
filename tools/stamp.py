"""公開前に実行する。中身から版番号を作り、index.html と version.json に書く。
これで、ブラウザに古いファイルが残っていても新旧が混ざらない。"""
import glob, hashlib, json, os, re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
js = sorted(['config.js', *glob.glob('js/*.js'), *glob.glob('games/**/*.js', recursive=True)])
v = hashlib.sha256(b''.join(open(f, 'rb').read() for f in [*js, 'style.css', 'vendor/qrcode.js'])).hexdigest()[:10]
s = open('index.html', encoding='utf-8').read()
s = re.sub(r'<script type="importmap">.*?</script>\n', '', s, flags=re.S)
s = re.sub(r'(style\.css|vendor/qrcode\.js|js/app\.js)(\?v=\w+)?"', rf'\1?v={v}"', s)
s = re.sub(r'<html lang="ja"[^>]*>', f'<html lang="ja" data-v="{v}">', s)
s = s.replace('</head>', '<script type="importmap">' + json.dumps({'imports': {'./' + f: f'./{f}?v={v}' for f in js}}, separators=(',', ':')) + '</script>\n</head>')
open('index.html', 'w', encoding='utf-8').write(s); json.dump({'v': v}, open('version.json', 'w')); print(v)
