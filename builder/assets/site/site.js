// What every page does in the browser. The pages are whole without it: it only adds these.
//
// Hovering a picture shows it at its full resolution beside the pointer: a small one (pixel art) enlarged by a whole
// factor to at least ZOOM.min px, sharp; a big one at most ZOOM.max px (and 60 % of the window); a cropped piece of a
// sheet (span.crop: the img's size and negative margins pick the piece) as that piece only. Shown only when it is
// ZOOM.gain times the size it is drawn at, so a picture already shown big gets none.
//
// A picture that fails to load: its fallback first (data-f, once), else hidden: .missing keeps its space, .gone (an
// <img data-gone>) takes none (site.css).
//
// A click on a link to a place on the same page scrolls there smoothly; one on a section's title (a.anchor) copies the
// link too.
//
// The list of articles keeps its scroll from page to page and over a refresh. On a phone it is a drawer (site.css),
// which the browser opens and closes: its scroll is put back as it opens.
(() => {
  const ZOOM = { min: 160, max: 480, gain: 1.5 };
  const largest = () => Math.min(ZOOM.max, innerHeight * 0.6, innerWidth * 0.6);
  let zoom = null, zoomed = null;

  function zoomBox(image) {
    const fullWidth = image.naturalWidth, fullHeight = image.naturalHeight;
    if (!fullWidth || !fullHeight || image.closest("#zoom")) return null;
    // pictures drawn on top of each other (an icon and its outline: the parent's other img children) are shown
    // together, each at the main picture's scale and in its place
    const layers = [...(image.parentElement?.children ?? [])]
      .filter(child => child.tagName === "IMG" && child.naturalWidth);
    if (layers.length > 1) return layeredBox(image, layers);
    const crop = image.parentElement?.classList.contains("crop") ? image.parentElement : null;
    const shown = image.getBoundingClientRect();
    // the piece, in the picture's own pixels
    const scale = fullWidth / (shown.width || 1), style = crop ? getComputedStyle(image) : null;
    const piece = crop
      ? { width: crop.clientWidth * scale, height: crop.clientHeight * scale,
        left: -parseFloat(style.marginLeft) * scale, top: -parseFloat(style.marginTop) * scale }
      : { width: fullWidth, height: fullHeight, left: 0, top: 0 };
    const side = Math.max(piece.width, piece.height), cap = largest();
    const factor = side < ZOOM.min ? Math.min(Math.ceil(ZOOM.min / side), Math.floor(cap / side) || 1)
      : Math.min(1, cap / side);
    const drawn = crop ? crop.getBoundingClientRect() : shown;
    if (side * factor < ZOOM.gain * Math.max(drawn.width, drawn.height)) return null;
    const box = document.createElement("div");
    box.id = "zoom";
    box.style.cssText = `width:${Math.round(piece.width * factor)}px;height:${Math.round(piece.height * factor)}px`;
    const big = document.createElement("img");
    big.src = image.currentSrc || image.src;
    big.style.cssText = `width:${fullWidth * factor}px;height:${fullHeight * factor}px;`
      + `margin:${-piece.top * factor}px 0 0 ${-piece.left * factor}px;`
        + (factor > 1 ? "image-rendering:pixelated" : "");
    box.appendChild(big);
    return box;
  }

  function layeredBox(image, layers) {
    const rects = layers.map(layer => layer.getBoundingClientRect()), main = image.getBoundingClientRect();
    const left = Math.min(...rects.map(rect => rect.left)), top = Math.min(...rects.map(rect => rect.top));
    const width = Math.max(...rects.map(rect => rect.right)) - left;
    const height = Math.max(...rects.map(rect => rect.bottom)) - top;
    // the main picture at its full resolution, within the same bounds as a single one
    let factor = image.naturalWidth / (main.width || 1);
    if (Math.max(width, height) * factor < ZOOM.min) factor = ZOOM.min / Math.max(width, height);
    factor = Math.min(factor, largest() / Math.max(width, height));
    if (factor < ZOOM.gain) return null;
    const box = document.createElement("div");
    box.id = "zoom";
    box.style.cssText = `width:${Math.round(width * factor)}px;height:${Math.round(height * factor)}px;position:fixed`;
    layers.forEach((layer, index) => {
      const big = document.createElement("img"), rect = rects[index], style = getComputedStyle(layer);
      big.src = layer.currentSrc || layer.src;
      big.style.cssText = `position:absolute;left:${(rect.left - left) * factor}px;top:${(rect.top - top) * factor}px;`
        + `width:${rect.width * factor}px;height:${rect.height * factor}px;`
        + `border-radius:${(parseFloat(style.borderTopLeftRadius) || 0) * factor}px;object-fit:${style.objectFit};`
        + (rect.width * factor > layer.naturalWidth ? "image-rendering:pixelated" : "");
      box.appendChild(big);
    });
    return box;
  }

  function placeZoom(event) {
    if (!zoom) return;
    const rect = zoom.getBoundingClientRect(), gap = 16;
    let left = event.clientX + gap, top = event.clientY + gap;
    if (left + rect.width > innerWidth - 4) left = Math.max(4, event.clientX - gap - rect.width);
    if (top + rect.height > innerHeight - 4) top = Math.max(4, innerHeight - 4 - rect.height);
    zoom.style.left = left + "px";
    zoom.style.top = top + "px";
  }
  const closeZoom = () => {
    zoom?.remove();
    zoom = zoomed = null;
  };

  document.addEventListener("mouseover", event => {
    const image = event.target.closest?.("img");
    if (image === zoomed) return;
    closeZoom();
    if (!image) return;
    const box = zoomBox(image);
    if (!box) return;
    zoom = box;
    zoomed = image;
    document.body.appendChild(box);
    placeZoom(event);
  });
  document.addEventListener("mousemove", placeZoom);
  addEventListener("scroll", closeZoom, true);

  document.addEventListener("error", event => {
    const image = event.target;
    if (!(image instanceof HTMLImageElement)) return;
    const fallback = image.dataset.f;
    if (fallback) {
      image.dataset.f = "";
      image.src = fallback;
      return;
    }
    image.classList.add("gone" in image.dataset ? "gone" : "missing");
  }, true);

  // the tab's own scroll, else (a page opened in a new tab) the last one of any tab. The page (shell.html) calls
  // restoreSidebar right after the list, before it is drawn, so it never jumps
  const SCROLL_KEY = "sidebar-scroll";
  window.restoreSidebar = () => {
    const sidebar = document.getElementById("side");
    // a drawer left open would still be open on coming back to the page, or lie over the list of a widened window
    const closeDrawer = () => sidebar.hidePopover?.();
    matchMedia("(max-width: 760px)").addEventListener("change", closeDrawer);
    const restore = () => {
      sidebar.scrollTop = +(sessionStorage.getItem(SCROLL_KEY) ?? localStorage.getItem(SCROLL_KEY) ?? 0);
    };
    try {
      restore();
    } catch {
      addEventListener("pagehide", closeDrawer);
      return;  // the browser allows no storage
    }
    sidebar.addEventListener("toggle", event => {
      if (event.newState === "open") restore();
    });
    addEventListener("pagehide", () => {
      // a closed drawer has no height, and no scroll to keep
      if (sidebar.clientHeight) {
        sessionStorage.setItem(SCROLL_KEY, sidebar.scrollTop);
        localStorage.setItem(SCROLL_KEY, sidebar.scrollTop);
      }
      closeDrawer();
    });
    // a new tab opens while this page stays
    sidebar.addEventListener("scrollend", () => localStorage.setItem(SCROLL_KEY, sidebar.scrollTop));
  };

  document.addEventListener("click", event => {
    const link = event.target.closest?.('a[href^="#"]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const view = document.getElementById("view");
    view.classList.add("jump");
    view.addEventListener("scrollend", () => view.classList.remove("jump"), { once: true });
    // where the browser allows no copying, the address bar has the link
    if (link.classList.contains("anchor")) navigator.clipboard?.writeText(link.href).catch(() => {});
  });
})();
