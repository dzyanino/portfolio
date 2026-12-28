import type { Book } from "./types";

/**
 * The whole story. Add pages and panels here; the engine needs no change.
 *
 * Art lives in src/assets/manga/. A file that does not exist yet is replaced
 * by a placeholder showing its path and export size; drop the real file in
 * and the placeholder disappears.
 */
export const book: Book = {
  direction: "ltr",
  pages: [
    {
      id: "page-01",
      panels: [
        {
          id: "p1",
          shape: [[28, 28], [760, 28], [660, 380], [28, 420]],
          art: { kind: "image", src: "page-01/panel-1.webp" },
          alt: {
            en: "Panel 1: single image, art to come.",
            fr: "Case 1 : image simple, dessin à venir.",
          },
          bubbles: [
            {
              id: "hello",
              box: [36, 34, 250, 120],
              tail: [245, 195],
              text: {
                en: "Salama, I'm Doneli Dzyanino!",
                fr: "Salama, je suis Doneli Dzyanino !",
              },
            },
          ],
        },
        {
          id: "p2",
          shape: [[779, 28], [1252, 28], [1252, 342], [679, 379]],
          art: { kind: "frames", dir: "page-01/panel-2", count: 12, fps: 6 },
          alt: {
            en: "Panel 2: animation played once, art to come.",
            fr: "Case 2 : animation jouée une fois, dessin à venir.",
          },
        },
        {
          id: "p3",
          shape: [[28, 438], [1252, 360], [1252, 692], [28, 692]],
          art: {
            kind: "layers",
            layers: [
              { id: "background", src: "page-01/panel-3/background.webp" },
              {
                id: "body",
                src: "page-01/panel-3/body.webp",
                box: [470, 92, 230, 240],
                origin: "50% 100%",
                idle: { scale: 1.015, duration: 1.6 },
              },
              {
                id: "arm",
                src: "page-01/panel-3/arm.webp",
                box: [690, 130, 220, 70],
                origin: "0% 50%",
              },
              {
                id: "effect",
                src: "page-01/panel-3/effect.webp",
                box: [960, 50, 210, 90],
                idle: { y: -8, duration: 0.9 },
              },
            ],
          },
          alt: {
            en: "Panel 3: layered image with a clickable arm, art to come.",
            fr: "Case 3 : image en calques avec un bras cliquable, dessin à venir.",
          },
          bubbles: [
            {
              id: "intro",
              box: [70, 128, 330, 130],
              tail: [462, 205],
              text: {
                en: "All right, let's do this one last time. Click my arm!",
                fr: "Allez, je vous la refais une dernière fois. Cliquez sur mon bras !",
              },
              size: 17,
            },
            {
              id: "ouch",
              kind: "shout",
              box: [950, 165, 230, 145],
              tail: [890, 185],
              text: { en: "Hey!", fr: "Hé !" },
              size: 26,
              hidden: true,
            },
          ],
          hotspots: [
            {
              id: "arm",
              label: { en: "Raise the arm", fr: "Lever le bras" },
              area: [[690, 130], [910, 130], [910, 200], [690, 200]],
              actions: [
                {
                  type: "animate",
                  layer: "arm",
                  to: { rotation: -28 },
                  duration: 0.45,
                  ease: "back.out(2.5)",
                },
                { type: "bubble", bubble: "ouch" },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "page-02",
      panels: [
        {
          id: "p1",
          shape: [[28, 28], [430, 28], [350, 692], [28, 692]],
          art: { kind: "image", src: "page-02/panel-1.webp" },
          alt: {
            en: "Panel 1: tall single image, art to come.",
            fr: "Case 1 : image simple en hauteur, dessin à venir.",
          },
          bubbles: [
            {
              id: "caption",
              kind: "caption",
              box: [20, 20, 240, 64],
              text: { en: "Meanwhile…", fr: "Pendant ce temps…" },
              size: 16,
            },
          ],
        },
        {
          id: "p2",
          shape: [
            [448, 28], [1252, 28], [1252, 290], [840, 374], [806, 328], [403, 400],
          ],
          art: {
            kind: "frames",
            dir: "page-02/panel-2",
            count: 8,
            fps: 8,
            loop: true,
          },
          alt: {
            en: "Panel 2: looping animation, art to come.",
            fr: "Case 2 : animation en boucle, dessin à venir.",
          },
        },
        {
          id: "p3",
          shape: [
            [401, 418], [798, 348], [832, 394], [1252, 308], [1252, 692], [368, 692],
          ],
          art: { kind: "image", src: "page-02/panel-3.webp" },
          alt: {
            en: "Panel 3: single image with a link, art to come.",
            fr: "Case 3 : image simple avec un lien, dessin à venir.",
          },
          bubbles: [
            {
              id: "github",
              box: [560, 200, 280, 130],
              tail: [500, 330],
              text: {
                en: "Click here to see my code!",
                fr: "Cliquez ici pour voir mon code !",
              },
            },
          ],
          hotspots: [
            {
              id: "github",
              label: {
                en: "Open my GitHub profile in a new tab",
                fr: "Ouvrir mon profil GitHub dans un nouvel onglet",
              },
              area: { cx: 700, cy: 265, rx: 140, ry: 65 },
              href: "https://github.com/dzyanino",
            },
          ],
        },
      ],
    },
  ],
};
