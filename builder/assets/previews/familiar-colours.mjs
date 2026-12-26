// Recolours the Prime Familiars' pictures by their element, in the browser, as the game does it with a shader.
//
// The element materials Demon_Sprite_Fire/_Water/_Wind/_Earth (DemonCombinedSlot.demonAttributeMat[DmgType − 1]): the
// All In 1 Sprite Shader with HSV_ON and GLOW_ON: _HsvShift (degrees), _HsvSaturation 1.274, _HsvBright 1, _Glow 0.4,
// _GlowColor, _GlowGlobal 1, no glow texture
const MATERIALS = {  // by DmgType
  1: { shift: 185, glow: [0.447, 0, 0] },
  2: { shift: 325, glow: [0, 0.033, 0.447] },
  3: { shift: 21, glow: [0.271, 0.737, 0.549] },
  4: { shift: 146, glow: [0.969, 0.721, 0.515] },
};
const SATURATION = 1.274, GLOW = 0.4;

// the shader's HSV step (a hue rotation in YIQ, scaled by saturation and brightness), then its glow: the colour plus
// itself × alpha × _Glow × _GlowColor. pixels: red, green, blue, alpha of each, 0–255
function tint(pixels, element) {
  const { shift, glow } = MATERIALS[element], angle = shift * Math.PI / 180;
  const cosine = SATURATION * Math.cos(angle), sine = SATURATION * Math.sin(angle);
  const matrix = [  // a row for each of red, green and blue
    [.299 + .701 * cosine + .168 * sine, .587 - .587 * cosine + .330 * sine, .114 - .114 * cosine - .497 * sine],
    [.299 - .299 * cosine - .328 * sine, .587 + .413 * cosine + .035 * sine, .114 - .114 * cosine + .292 * sine],
    [.299 - .3 * cosine + 1.25 * sine, .587 - .588 * cosine - 1.05 * sine, .114 + .886 * cosine - .203 * sine],
  ];
  for (let at = 0; at < pixels.length; at += 4) {
    const alpha = pixels[at + 3] / 255;
    if (!alpha) continue;
    const red = pixels[at] / 255, green = pixels[at + 1] / 255, blue = pixels[at + 2] / 255;
    for (let channel = 0; channel < 3; channel++) {
      const row = matrix[channel], shifted = row[0] * red + row[1] * green + row[2] * blue;
      const lit = shifted + shifted * alpha * alpha * GLOW * glow[channel];
      pixels[at + channel] = Math.max(0, Math.min(255, Math.round(lit * 255)));
    }
  }
}

function loadPicture(address) {
  const image = new Image();
  image.fetchPriority = "high";
  return new Promise((done, fail) => {
    image.onload = () => done(image);
    image.onerror = fail;
    image.src = address;
  });
}
function recolour(image, element) {
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.drawImage(image, 0, 0);
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  tint(pixels.data, element);
  context.putImageData(pixels, 0, 0);
  return canvas.toDataURL();
}
// each body picture recoloured once (by its file and element) and kept for every redraw
const recoloured = new Map();  // file|element → a promise of the recoloured picture's address
function recolouredPicture(file, element) {
  const key = `${file}|${element}`;
  if (!recoloured.has(key)) {
    // a picture that does not load stays as the game's own (uncoloured) one
    recoloured.set(key, loadPicture(file).then(image => recolour(image, element), () => file));
  }
  return recoloured.get(key);
}

// the familiars' bodies in root; each stays hidden until its colour is ready (wiki.css .pf)
export function paintFamiliars(root) {
  for (const body of root.querySelectorAll("img.pfb[data-el]:not(.tinted)")) {
    body.dataset.src ??= body.getAttribute("src");
    recolouredPicture(body.dataset.src, +body.dataset.el).then(address => {
      body.src = address;
      body.classList.add("tinted");
    });
  }
}
