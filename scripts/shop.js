import { loadProductFetch } from "./data/Products.js";
import { glowEffect } from "./utils/glare.js";
import { cartFrontend } from "./utils/cartFrontend.js";
import { themeToggle } from "./utils/themeToggle.js";
import { initSpotlight } from "./Collections/spotlight.js";
import { initGrid } from "./Collections/grid.js";

import { withLoader } from "./utils/loader.js";

const init = async () => {

  await withLoader(loadProductFetch);

  glowEffect();
  cartFrontend();
  themeToggle();
  initSpotlight();
  initGrid();
};

init();