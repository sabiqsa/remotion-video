// Video "kenapa kelingking kaki kepentok sakit banget?" — 1080x1920, 60fps.
import React from "react";
import { ClosingCta, DEFAULT_CTA } from "../brand/BrandClosingPixel";
import { ShortVideo } from "../brand/short/ShortVideo";
import { DRACIN } from "./beats";
import { Overlay } from "./Overlay";
import { ASK, headScreen, Scene3D } from "./Scene3D";
import { SCRIPT, SOURCE } from "./script";
import { SFX } from "./sfx";
import { VO } from "./vo.generated";

export const Kepentok: React.FC<{ cta?: ClosingCta }> = ({ cta = DEFAULT_CTA }) => (
  <ShortVideo
    cta={cta}
    script={SCRIPT}
    vo={VO}
    sfx={SFX}
    source={SOURCE}
    dracin={DRACIN}
    faceScreen={headScreen}
    Scene3D={Scene3D}
    ask={ASK}
    Overlay={Overlay}
    background="linear-gradient(180deg, #2b1a17 0%, #3b2622 100%)"
  />
);
