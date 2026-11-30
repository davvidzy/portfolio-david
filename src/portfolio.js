import './styles/tokens.css';
import './styles/base.css';
import './styles/curtain.css';
import './styles/header.css';
import './styles/work.css';
import './styles/footer.css';
import './styles/cookie.css';
import './styles/project.css';

import { bootPage } from './js/common.js';
import { initProjectIntro } from './js/project-intro.js';
import { initWork } from './js/sections/work.js';

bootPage((entrance) => {
  initWork();
  entrance.started.then(initProjectIntro); // title and filters enter as the curtain opens
});
