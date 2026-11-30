import { bootPage } from './js/common.js';
import { initAboutStage } from './js/about/stage.js';

bootPage(
  (entrance) => {
    initAboutStage(entrance); // photo and dots settle, then the title and text enter (see about/stage.js)
  },
  { curtain: false } // the page opens on the last frame of the intro video: it has its own entrance, no tiles
);
