# Sudheesh S — Developer portfolio

[Visit the live portfolio](https://sudheeshsura.vercel.app/)

This portfolio features Learn Python, VillageConnect, Jarvis, Choco Treats and FashionShop. It uses HTML, CSS and JavaScript, with a WebGL animation behind the portrait. The site runs directly from the project files. All fonts, images and the downloadable resume are included.

## Run locally

For a quick preview, download the ZIP from GitHub, extract it and open `index.html` in a modern browser. Keep the `assets` folder beside `index.html`.

To run a local server, install Git and Python 3, then clone the repository and enter the project folder.

```sh
git clone https://github.com/sudhee004/portfoliosudheesh.git
cd portfoliosudheesh
```

If you already have the project, open a terminal in the folder containing `index.html` and start the server there.

**Windows**

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

**macOS or Linux**

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local portfolio](http://127.0.0.1:8000/) and select **View my work** to explore the projects. Refresh the browser after editing a file. Press **Ctrl+C** in the terminal to stop the server.

## Edit the portfolio

| File | What to change |
| --- | --- |
| `index.html` | Introduction, project cards, case studies, experience and contact links |
| `app.js` | Rotating job titles, theme switch, project dialogs and motion controls |
| `styles.css` | Layout, typography, colours and mobile breakpoints |
| `scenes.css` | Project cover illustrations |
| `liquid.js` | WebGL geometry, lighting and pointer interaction |
| `assets/` | Portrait, resume PDF, images, fonts and licence files |

Use the hanging sun or moon to switch themes. The **Motion** control pauses the animation. The site respects the device’s reduced-motion setting and shows a still image when WebGL is unavailable.
