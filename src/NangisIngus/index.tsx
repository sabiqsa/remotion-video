// Video "kenapa nangis bikin hidung meler?" — 1080x1920, 60fps.
import React from "react";
import { ClosingCta, DEFAULT_CTA } from "../brand/BrandClosingPixel";
import { ShortVideo } from "../brand/short/ShortVideo";
import { DRACIN } from "./beats";
import { Overlay } from "./Overlay";
import { ASK, faceScreen, Scene3D } from "./Scene3D";
import { SCRIPT, SOURCE } from "./script";
import { SFX } from "./sfx";
import { VO } from "./vo.generated";

export const NangisIngus: React.FC<{ cta?: ClosingCta }> = ({ cta = DEFAULT_CTA }) => (
  <ShortVideo
    cta={cta}
    script={SCRIPT}
    vo={VO}
    sfx={SFX}
    source={SOURCE}
    dracin={DRACIN}
    faceScreen={faceScreen}
    Scene3D={Scene3D}
    ask={ASK}
    Overlay={Overlay}
    background="linear-gradient(180deg, #1f3b37 0%, #2a4d48 100%)"
  />
);
