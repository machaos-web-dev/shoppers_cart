import { loadProductFetch } from "./data/Products.js";
import { glowEffect } from "./utils/glare.js";
import { cartFrontend } from "./utils/cartFrontend.js";
import { themeToggle } from "./utils/themeToggle.js";
import { initSpotlight } from "./Collections/spotlight.js";
import { initGrid } from "./Collections/grid.js";

const init = async () => {

  await loadProductFetch();

  glowEffect();
  cartFrontend();
  themeToggle();
  initSpotlight();
  initGrid();
};

init();