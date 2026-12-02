// Video "kenapa pas mau tidur kaget kayak jatuh?" — 1080x1920, 60fps.
import React from "react";
import { ClosingCta, DEFAULT_CTA } from "../brand/BrandClosingPixel";
import { ShortVideo } from "../brand/short/ShortVideo";
import { DRACIN } from "./beats";
import { Overlay } from "./Overlay";
import { ASK, faceScreen, Scene3D } from "./Scene3D";
import { SCRIPT, SOURCE } from "./script";
import { SFX } from "./sfx";
import { VO } from "./vo.generated";

export const KagetTidur: React.FC<{ cta?: ClosingCta }> = ({ cta = DEFAULT_CTA }) => (
  <ShortVideo
    cta={cta}
    script={SCRIPT}
    vo={VO}
    sfx={SFX}
    source={SOURCE}
    dracin={DRACIN}
    faceScreen={faceScreen}
    Scene3D={Scene3D}
    Overlay={Overlay}
    ask={ASK}
    background="linear-gradient(180deg, #121833 0%, #1d2440 100%)"
  />
);
