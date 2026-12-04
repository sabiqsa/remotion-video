// Video "kenapa pas pilek makanan jadi hambar?" — 1080x1920, 60fps.
import React from "react";
import { ClosingCta, DEFAULT_CTA } from "../brand/BrandClosingPixel";
import { ShortVideo } from "../brand/short/ShortVideo";
import { DRACIN } from "./beats";
import { Overlay } from "./Overlay";
import { faceScreen, Scene3D } from "./Scene3D";
import { SCRIPT, SOURCE } from "./script";
import { SFX } from "./sfx";
import { VO } from "./vo.generated";

export const PilekHambar: React.FC<{ cta?: ClosingCta }> = ({ cta = DEFAULT_CTA }) => (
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
    background="linear-gradient(180deg, #1a0a10 0%, #2a1018 100%)"
  />
);
