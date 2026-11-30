import { bootPage } from './js/common.js';
import { initProjectIntro } from './js/project-intro.js';
import { initToolTips } from './js/tool-tips.js';
import { initVideos } from './js/video-visible.js';

bootPage((entrance) => {
  entrance.started.then(initProjectIntro); // title and details enter as the curtain opens
});
initToolTips();
initVideos();
