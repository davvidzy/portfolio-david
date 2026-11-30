import './styles/tokens.css';
import './styles/base.css';
import './styles/curtain.css';
import './styles/header.css';
import './styles/hero.css';
import './styles/work.css';
import './styles/services.css';
import './styles/about.css';
import './styles/testimonials.css';
import './styles/footer.css';
import './styles/cookie.css';

import { bootPage } from './js/common.js';
import { initIntro } from './js/intro.js';
import { initHero } from './js/hero/index.js';
import { initScrollHint } from './js/hero/hint.js';
import { initWork } from './js/sections/work.js';
import { initServices } from './js/sections/services.js';
import { initTestimonials } from './js/sections/testimonials.js';

bootPage((entrance) => {
  initHero();
  initScrollHint(entrance);
  initWork();
  initServices();
  initTestimonials();
  entrance.started.then(initIntro); // hero text enters as the curtain opens
});
