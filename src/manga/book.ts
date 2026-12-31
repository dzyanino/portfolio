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
          shape: [[28, 28], [550, 28], [550, 360], [28, 360]],
          art: { kind: "image", src: "page-01/panel-01/01.webp" },
          alt: {
            en: "01",
            fr: "01",
          },
        },
        {
          id: "p2",
          shape: [[570, 28], [950, 28], [950, 360], [570, 360]],
          art: { kind: "image", src: "page-01/panel-02/02.webp" },
          alt: {
            en: "02",
            fr: "02",
          },
        },
        {
          id: "p3",
          shape: [[970, 28], [1252, 28], [1252, 360], [970, 360]],
          art: { kind: "image", src: "page-01/03.webp" },
          alt: {
            en: "03",
            fr: "03",
          },
        },
        {
          id: "p4",
          shape: [[28, 380], [596, 380], [506, 692], [28, 692]],
          art: { kind: "image", src: "page-01/04.webp" },
          alt: {
            en: "04",
            fr: "04",
          },
        },
        {
          id: "p5",
          shape: [[616, 380], [1252, 380], [1252, 692], [526, 692]],
          art: { kind: "image", src: "page-01/05.webp" },
          alt: {
            en: "05",
            fr: "05",
          },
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
            en: "01",
            fr: "01",
          },
        },
        {
          id: "p2",
          shape: [
            [450, 28], [850, 28], [850, 290], [418, 290],
          ],
          art: {
            kind: "frames",
            dir: "page-02/panel-2",
            count: 8,
            fps: 8,
            loop: true,
          },
          alt: {
            en: "02",
            fr: "02",
          },
        },
        {
          id: "p3",
          shape: [
            [870, 28], [1252, 28], [1252, 290], [870, 290],
          ],
          art: {
            kind: "frames",
            dir: "page-02/panel-2",
            count: 8,
            fps: 8,
            loop: true,
          },
          alt: {
            en: "02",
            fr: "02",
          },
        },
        {
          id: "p4",
          shape: [
            [416, 310], [1252, 310], [1252, 692], [370, 692]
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
    {
      id: "page-03",
      panels: [
        {
          id: "p1",
          shape: [[28, 28], [430, 28], [430, 290], [28, 290]],
          art: { kind: "image", src: "page-02/panel-1.webp" },
          alt: {
            en: "01",
            fr: "01",
          },
        },
        {
          id: "p2",
          shape: [
            [450, 28], [1252, 28], [1252, 290], [450, 290],
          ],
          art: {
            kind: "frames",
            dir: "page-02/panel-2",
            count: 8,
            fps: 8,
            loop: true,
          },
          alt: {
            en: "02",
            fr: "02",
          },
        },
        {
          id: "p3",
          shape: [
            [28, 310], [1252, 310], [1252, 692], [28, 692]
          ],
          art: { kind: "image", src: "page-02/panel-3.webp" },
          alt: {
            en: "Panel 3: single image with a link, art to come.",
            fr: "Case 3 : image simple avec un lien, dessin à venir.",
          },
        },
      ],
    },
    {
      id: "page-04",
      panels: [
        {
          id: "p1",
          shape: [[28, 28], [350, 28], [430, 692], [28, 692]],
          art: { kind: "image", src: "page-02/panel-1.webp" },
          alt: {
            en: "01",
            fr: "01",
          },
        },
        {
          id: "p2",
          shape: [
            [370, 28], [1252, 28], [1252, 692], [450, 692],
          ],
          art: {
            kind: "frames",
            dir: "page-02/panel-2",
            count: 8,
            fps: 8,
            loop: true,
          },
          alt: {
            en: "02",
            fr: "02",
          },
        },
      ],
    },
    {
      id: "page-05",
      panels: [
        {
          id: "p1",
          shape: [[28, 28], [1252, 28], [1252, 692], [28, 692]],
          art: { kind: "image", src: "page-02/panel-1.webp" },
          alt: {
            en: "01",
            fr: "01",
          },
        },
      ],
    },
  ],
};
