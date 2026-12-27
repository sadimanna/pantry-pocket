from pathlib import Path
import base64
root = Path(__file__).resolve().parents[1]
dist = root / "dist" if (root / "dist" / "index.html").is_file() else root
html = (dist / "index.html").read_text()
css = (dist / "style.css").read_text()
icon = "data:image/png;base64," + base64.b64encode((dist / "icon-192.png").read_bytes()).decode()
css = css.replace("url(icon-192.png)", 'url("' + icon + '")')
html = html.replace('<link rel="manifest" href="manifest.webmanifest">', '').replace('href="icon-192.png"', 'href="' + icon + '"')
html = html.replace('<link rel="stylesheet" href="style.css">', '<style>' + css + '</style>')
html = html.replace('<script defer src="categories.js"></script>', '').replace('<script defer src="share.js"></script>', '').replace('<script defer src="app.js"></script>', '')
html = html.replace('<body>', '<body data-portable="true">')
html = html.replace('<a class="portable-link" id="portable-download" href="Pantry-Pocket.html" download="Pantry-Pocket.html">','<a class="portable-link" id="portable-download" hidden>')
scripts = '\n'.join((dist / name).read_text() for name in ('categories.js','share.js','app.js')).replace('</script', r'<\/script')
html = html.replace('</body>', '<script>\n'+scripts+'\n</script>\n</body>')
(dist / "Pantry-Pocket.html").write_text(html)
