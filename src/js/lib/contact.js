const WHATSAPP = '5561996727795';
const INSTAGRAM = 'davvidzy';
const LINKEDIN = 'davidanchieta';

export const whatsappUrl = (text) =>
  `https://wa.me/${WHATSAPP}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
export const instagramUrl = () => `https://instagram.com/${INSTAGRAM}`;
export const linkedinUrl = () => `https://www.linkedin.com/in/${LINKEDIN}`;
