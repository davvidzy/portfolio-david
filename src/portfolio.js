import { bootPage } from './js/common.js';
import { initProjectIntro } from './js/project-intro.js';
import { initWork } from './js/sections/work.js';

bootPage((entrance) => {
  initWork();
  entrance.started.then(initProjectIntro); // title and filters enter as the curtain opens
});
