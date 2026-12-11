import type { CSSProperties } from "react";
import type { HomeAppearance } from "../../lib/cms/home-settings";
import { DEFAULT_HOME_APPEARANCE } from "../../lib/cms/home-settings";
export function homeStyle(value?:HomeAppearance):CSSProperties {
 const {header,hero,layout}=value||DEFAULT_HOME_APPEARANCE;
 return {
  '--home-header-height':`${header.height}px`,'--home-mobile-header-height':`${header.mobileHeight}px`,
  '--home-menu-gap':`${header.menuGap}px`,'--home-logo-size':`${header.logoSize}px`,
  '--home-header-justify':header.alignment==='center'?'center':'space-between',
  '--home-hero-height':`${hero.height}px`,'--home-mobile-hero-height':`${hero.mobileHeight}px`,
  '--home-actions-bottom':`${hero.actionsBottom??58}px`,'--home-countdown-bottom':`${hero.countdownPosition==='custom'?(hero.countdownBottom??110):(hero.actionsBottom??58)}px`,
  '--home-title-size':`${hero.titleSize}px`,'--home-mobile-title-size':`${hero.mobileTitleSize}px`,
  '--home-title-leading':hero.titleLineHeight,'--home-description-leading':hero.descriptionLineHeight,
  '--home-copy-top':`${hero.contentTop}px`,'--home-description-gap':`${hero.descriptionGap}px`,
  '--home-shade-opacity':hero.shadeOpacity,'--home-slide-transition':`${hero.transitionSeconds}s`,
  '--home-slide-interval':`${hero.intervalSeconds}s`,'--home-spacing':`${layout.sectionSpacing}px`,
  '--home-mobile-spacing':`${layout.mobileSectionSpacing}px`,'--home-card-gap':`${layout.cardGap}px`,
  '--home-text-leading':layout.textLineHeight,'--home-width':`${layout.contentWidth}px`,
 } as CSSProperties;
}
