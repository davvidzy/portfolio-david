import { bootPage } from './js/common.js';
import { initProjectIntro } from './js/project-intro.js';

bootPage((entrance) => {
  entrance.started.then(initProjectIntro); // name, description and button enter as the curtain opens
});
