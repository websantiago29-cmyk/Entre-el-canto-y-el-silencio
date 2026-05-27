# Entre el canto y el silencio
### Santiago Mera

Página web de investigación-creación sobre los alabaos de Bojayá como práctica de memoria, duelo y resistencia.

---

## Estructura del proyecto

```
entre-el-canto/
│
├── index.html
├── styles.css
├── script.js
│
├── assets/
│   ├── images/
│   │   ├── portada-rio.jpg        ← imagen de portada (río oscuro, niebla)
│   │   ├── rio-niebla.jpg         ← sección "La espera"
│   │   ├── orilla-silencio.jpg    ← sección "Lo que no se cierra"
│   │   ├── comunidad-espaldas.jpg ← sección "Memoria cantada"
│   │   ├── agua-textura.jpg       ← secciones "Contra el contenido" y "Volver"
│   │   ├── iglesia-ausencia.jpg   ← sección "Ausencia"
│   │   └── mapa-rio.jpg           ← sección "La interfaz como umbral"
│   │
│   └── audio/
│       ├── entrada-silencio.mp3   ← audio inicial, portada
│       ├── alabao-fragmento-1.mp3 ← primer fragmento, sección "Memoria cantada"
│       ├── respiracion-pausa.mp3  ← sección "Lo que no se cierra"
│       ├── rio-ambiente.mp3       ← audio de fondo de río
│       ├── alabao-fragmento-2.mp3 ← segundo fragmento, sección "Ausencia"
│       └── cierre-silencio.mp3    ← audio final, sección "Cierre"
│
└── README.md
```

---

## Agregar imágenes y audios

1. Abre la carpeta `assets/images/` y copia tus imágenes con **exactamente** estos nombres:
   - `portada-rio.jpg`
   - `rio-niebla.jpg`
   - `orilla-silencio.jpg`
   - `comunidad-espaldas.jpg`
   - `agua-textura.jpg`
   - `iglesia-ausencia.jpg`
   - `mapa-rio.jpg`

2. Abre la carpeta `assets/audio/` y copia tus audios con **exactamente** estos nombres:
   - `entrada-silencio.mp3`
   - `alabao-fragmento-1.mp3`
   - `respiracion-pausa.mp3`
   - `rio-ambiente.mp3`
   - `alabao-fragmento-2.mp3`
   - `cierre-silencio.mp3`

> **Nota:** Si tus imágenes son `.png` o `.webp`, cámbiales el nombre al copiarlas (o ajusta las extensiones en `index.html`). Lo mismo para audios en `.ogg` o `.wav`.

---

## Correr el proyecto localmente

La página **no puede abrirse directamente** haciendo doble clic en `index.html` porque los navegadores bloquean la carga de archivos de audio e imágenes desde `file://` por razones de seguridad.

Necesitas un servidor local. Tienes varias opciones:

### Opción A — VS Code con Live Server
1. Instala la extensión **Live Server** en VS Code.
2. Abre la carpeta del proyecto en VS Code.
3. Haz clic derecho sobre `index.html` → **Open with Live Server**.
4. Se abre automáticamente en `http://127.0.0.1:5500`.

### Opción B — Python (sin instalar nada extra)
```bash
# Python 3
cd entre-el-canto
python -m http.server 8000
```
Luego abre `http://localhost:8000` en el navegador.

### Opción C — Node.js con npx
```bash
cd entre-el-canto
npx serve .
```

---

## Subir a GitHub Pages

1. Crea un repositorio en GitHub (p. ej. `entre-el-canto`).
2. Sube todos los archivos:
   ```bash
   git init
   git add .
   git commit -m "primera versión"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/entre-el-canto.git
   git push -u origin main
   ```
3. En GitHub, ve a **Settings → Pages**.
4. En "Source", selecciona la rama `main` y la carpeta `/root`.
5. Haz clic en **Save**.
6. En unos minutos estará en: `https://TU_USUARIO.github.io/entre-el-canto/`

> **Atención con el tamaño de los audios:** GitHub Pages tiene un límite de 100 MB por archivo y 1 GB por repositorio. Si tus audios son pesados, considera usar [Git LFS](https://git-lfs.github.com/) o alojar los audios en un servicio externo (SoundCloud, AWS S3, etc.) y actualizar las rutas en `index.html`.

---

## Subir a Vercel

1. Instala Vercel CLI (opcional):
   ```bash
   npm i -g vercel
   ```
2. Desde la carpeta del proyecto:
   ```bash
   vercel
   ```
   Sigue las instrucciones: crea una cuenta o inicia sesión, selecciona el directorio actual.

**O sin CLI:**
1. Ve a [vercel.com](https://vercel.com) e inicia sesión.
2. Haz clic en **Add New → Project**.
3. Importa desde GitHub o arrastra la carpeta del proyecto.
4. Vercel detecta automáticamente que es un sitio estático.
5. Haz clic en **Deploy**.

---

## Notas técnicas

- **Fuentes**: La página carga EB Garamond, Cormorant Garamond y Libre Baskerville desde Google Fonts. Requiere conexión a internet la primera vez; luego quedan en caché.
- **Audio**: Los navegadores modernos requieren que el usuario interactúe con la página antes de reproducir audio. Por eso el primer clic es en "Entrar escuchando". Esto es comportamiento esperado y ético.
- **Pausa obligada**: En la sección "Lo que no se cierra", el segundo texto aparece después de 4 segundos de permanencia en esa sección. No es un error.
- **Palabras fragmentadas**: En la sección 5, las palabras aparecen con retardo escalonado al entrar en vista.
- **Reducción de movimiento**: Si el sistema del usuario tiene activada la preferencia `prefers-reduced-motion`, todas las animaciones se desactivan automáticamente.

---

## Accesibilidad

- Textos con contraste WCAG AA.
- Controles de audio visibles y accionables por teclado.
- Etiquetas ARIA en todos los elementos interactivos.
- La experiencia es comprensible sin sonido (el texto es el contenido principal).
- Navegación por teclado funcional con foco visible.

---

*Entre el canto y el silencio — Santiago Mera*
