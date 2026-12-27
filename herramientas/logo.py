# Prepara el logo con el que sale la web al añadirla a la pantalla de inicio del móvil: rellena las esquinas y hace los tamaños.
# Uso: python3 -I herramientas/logo.py <imagen cuadrada> [--radio 0.16] [--hoja foto.png]     (necesita Pillow y OpenCV; la web y GitHub no lo usan)
import argparse, os
import cv2, numpy as np
from PIL import Image, ImageOps

def sin_esquinas(a, radio):
    """El iPhone recorta las esquinas a su manera. Las que ya vienen redondeadas se rellenan con el reflejo de lo que tienen al lado."""
    n = a.shape[0]; r = radio * n; y, x = np.mgrid[0:n, 0:n].astype(np.float32); cx, cy = np.clip(x, r, n - 1 - r), np.clip(y, r, n - 1 - r); dx, dy = x - cx, y - cy; d = np.sqrt(dx * dx + dy * dy)
    k = np.where(d > r - 3, np.maximum(2 * (r - 3) - d, 0) / np.maximum(d, 1e-3), 1).astype(np.float32); return cv2.remap(a, cx + dx * k, cy + dy * k, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)

def con_margen(a, parte):
    """Para los móviles que recortan en círculo: el logo más pequeño, sobre su propio fondo desenfocado."""
    n = a.shape[0]; m = round(n * (1 / parte - 1) / 2); g = cv2.copyMakeBorder(a, m, m, m, m, cv2.BORDER_REPLICATE); b = cv2.GaussianBlur(g, (0, 0), n / 30); q = np.zeros(g.shape[:2], np.float32); q[m:m + n, m:m + n] = 1; q = cv2.GaussianBlur(q, (0, 0), n / 90); q = np.clip(q * 2 - 1, 0, 1)[..., None]
    return (g * q + b * (1 - q)).round().astype(np.uint8)

def main():
    p = argparse.ArgumentParser(); p.add_argument('imagen'); p.add_argument('--radio', type=float, default=.16); p.add_argument('--hoja'); o = p.parse_args()
    im = ImageOps.exif_transpose(Image.open(o.imagen)).convert('RGB'); n = min(im.size); im = ImageOps.fit(im, (n, n)); a = sin_esquinas(np.array(im), o.radio); d = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web', 'img')
    for lado, f, b in ((180, 'app-180.png', a), (192, 'app-192.png', a), (512, 'app-512.png', a), (512, 'app-512-m.png', con_margen(a, .8))): Image.fromarray(b).resize((lado, lado), Image.LANCZOS).save(os.path.join(d, f), optimize=True); print(f, os.path.getsize(os.path.join(d, f)) // 1024, 'KB')
    if o.hoja: Image.fromarray(np.hstack([cv2.resize(np.array(im), (600, 600), interpolation=cv2.INTER_AREA), cv2.resize(a, (600, 600), interpolation=cv2.INTER_AREA), np.array(Image.open(os.path.join(d, 'app-512-m.png')).resize((600, 600)))])).save(o.hoja)

if __name__ == '__main__': main()
